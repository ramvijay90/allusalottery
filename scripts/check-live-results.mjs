#!/usr/bin/env node
/**
 * Permanent Site-Wide Live Results & Deployment Health Checker
 * Usage:
 *   node scripts/check-live-results.mjs              # Audit all 74 states / ~734 games + live site HTML
 *   node scripts/check-live-results.mjs --sync       # Trigger production cron batch 0 & 1 first, then audit
 *   node scripts/check-live-results.mjs --base=http://127.0.0.1:3000
 */
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const dotenv = require('dotenv');
const mongoose = require('mongoose');

const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
dotenv.config({ path: path.join(rootDir, '.env.local'), quiet: true });
dotenv.config({ path: path.join(rootDir, '.env'), quiet: true });

const args = process.argv.slice(2);
const doSync = args.includes('--sync');
const baseArg = args.find((a) => a.startsWith('--base='));
const BASE_URL = (baseArg ? baseArg.slice('--base='.length) : (process.env.NEXT_PUBLIC_BASE_URL || 'https://allusalottery.com')).replace(/\/+$/, '');
const CRON_SECRET = process.env.CRON_SECRET || 'allusa_cron_secure_2026';

const DAY_MS = 24 * 60 * 60 * 1000;
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function formatShortUtc(d) {
  if (!d) return null;
  const dt = new Date(d);
  if (isNaN(dt.getTime())) return null;
  return `${MONTH_NAMES[dt.getUTCMonth()]} ${dt.getUTCDate()}, ${dt.getUTCFullYear()}`;
}

function isoDate(d) {
  if (!d) return null;
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? null : dt.toISOString().slice(0, 10);
}

async function fetchPageCheck(urlPath, expectedDateStr) {
  const url = `${BASE_URL}${urlPath}`;
  const t0 = Date.now();
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AllUSALottery-Monitor/1.0' },
      signal: AbortSignal.timeout(15000),
    });
    const text = await res.text();
    const allDates = [...new Set(text.match(/(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+202\d/gi) || [])];
    const dates = allDates.slice(0, 4);
    const sitemapUrls = urlPath === '/sitemap.xml' ? (text.match(/<loc>/g) || []).length : undefined;
    const staleNextDraw = /Next Draw:\s*(?:4\/25\/2026|9\/2[679]\/2026|2026-09|2026-04)/i.test(text);
    const matchesDb = expectedDateStr ? allDates.includes(expectedDateStr) : undefined;
    return {
      path: urlPath,
      status: res.status,
      ms: Date.now() - t0,
      ...(sitemapUrls !== undefined ? { sitemapUrls } : {}),
      ...(dates.length > 0 ? { dates } : {}),
      ...(expectedDateStr ? { expectedDate: expectedDateStr, matchesDb } : {}),
      ...(staleNextDraw ? { staleNextDraw: true } : {}),
    };
  } catch (err) {
    return { path: urlPath, status: 0, ms: Date.now() - t0, error: err.message };
  }
}

async function main() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in .env.local / environment');
  }

  let syncSummary;
  if (doSync) {
    syncSummary = [];
    for (const batch of [0, 1]) {
      const t0 = Date.now();
      const r = await fetch(`${BASE_URL}/api/cron/live-sync?secret=${encodeURIComponent(CRON_SECRET)}&batch=${batch}`, {
        headers: {
          'User-Agent': 'allusalottery-cron/1.0 (+https://allusalottery.com)',
          'Authorization': `Bearer ${CRON_SECRET}`,
        },
        signal: AbortSignal.timeout(60000),
      });
      const json = await r.json().catch(() => ({}));
      const stateUpdated = Array.isArray(json.stateSync)
        ? json.stateSync.reduce((s, x) => s + (x.updatedCount || 0), 0)
        : 0;
      const stateErrors = Array.isArray(json.stateSync)
        ? json.stateSync.filter((x) => x.error).map((x) => `${x.stateSlug}:${x.error}`)
        : [];
      syncSummary.push({
        batch,
        httpStatus: r.status,
        durationMs: json.durationMs || Date.now() - t0,
        nationalUpdated: Array.isArray(json.nationalSync) ? json.nationalSync.filter((x) => x?.updated).length : 0,
        stateUpdated,
        stateErrors,
      });
    }
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection.db;

  const [states, games] = await Promise.all([
    db.collection('states').find({}).project({ slug: 1, name: 1, country: 1 }).toArray(),
    db.collection('games').find({}).project({ stateSlug: 1, slug: 1, name: 1, lastDrawDate: 1, updatedAt: 1, numbers: 1 }).toArray(),
  ]);

  const nowMs = Date.now();
  const stateMap = new Map(states.map((s) => [s.slug, s]));
  const maxDateByState = new Map();

  let activeGames = 0;
  let fresh0to3d = 0;
  let attention4to7d = 0;
  let stale8to60d = 0;
  let retiredOrEmpty = 0;
  let updatedLast24h = 0;
  let mostRecentDrawIso = '';
  const staleActiveGames = [];
  const countryStats = {};

  for (const g of games) {
    const st = stateMap.get(g.stateSlug);
    const country = st?.country || 'Other';
    if (!countryStats[country]) {
      countryStats[country] = { states: new Set(), active: 0, fresh: 0, stale: 0, retired: 0, updated24h: 0, latestDraw: '' };
    }
    countryStats[country].states.add(g.stateSlug);

    const hasNums = Array.isArray(g.numbers) && g.numbers.length > 0;
    const drawMs = g.lastDrawDate ? new Date(g.lastDrawDate).getTime() : 0;
    const ageDays = drawMs > 0 ? Math.floor((nowMs - drawMs) / DAY_MS) : 9999;
    const drawIso = isoDate(g.lastDrawDate) || '';

    if (drawIso && drawIso > mostRecentDrawIso) mostRecentDrawIso = drawIso;
    if (drawIso && drawIso > countryStats[country].latestDraw) countryStats[country].latestDraw = drawIso;

    if (g.updatedAt && nowMs - new Date(g.updatedAt).getTime() <= DAY_MS) {
      updatedLast24h++;
      countryStats[country].updated24h++;
    }

    if (!hasNums || ageDays > 60) {
      retiredOrEmpty++;
      countryStats[country].retired++;
      continue;
    }

    activeGames++;
    countryStats[country].active++;

    const prevMax = maxDateByState.get(g.stateSlug) || 0;
    if (drawMs > prevMax) maxDateByState.set(g.stateSlug, drawMs);

    if (ageDays <= 3) {
      fresh0to3d++;
      countryStats[country].fresh++;
    } else if (ageDays <= 7) {
      attention4to7d++;
    } else {
      stale8to60d++;
      countryStats[country].stale++;
      staleActiveGames.push({
        url: `/results/${g.stateSlug}/${g.slug}`,
        name: g.name,
        lastDraw: drawIso,
        ageDays,
      });
    }
  }

  const byCountry = Object.fromEntries(
    Object.entries(countryStats).map(([k, v]) => [
      k,
      {
        states: v.states.size,
        active: v.active,
        fresh0to3d: v.fresh,
        stale8to60d: v.stale,
        retired: v.retired,
        updated24h: v.updated24h,
        latestDraw: v.latestDraw,
      },
    ])
  );

  // Representative live route checks across all 6 regions + sitemap
  const pick3Az = games.find((g) => g.stateSlug === 'az' && g.slug === 'pick-3');
  const f5Az = games.find((g) => g.stateSlug === 'az' && g.slug === 'fantasy-5');
  const xsAz = games.find((g) => g.stateSlug === 'az' && g.slug === 'powerball-xs-os');
  const pbCa = games.find((g) => g.stateSlug === 'ca' && g.slug === 'powerball');

  const routeTargets = [
    ['/', null],
    ['/live-results', formatShortUtc(mostRecentDrawIso)],
    ['/sitemap.xml', null],
    ['/results/az', formatShortUtc(maxDateByState.get('az'))],
    ['/results/az/fantasy-5', formatShortUtc(f5Az?.lastDrawDate)],
    ['/results/az/pick-3', formatShortUtc(pick3Az?.lastDrawDate)],
    ['/results/az/powerball-xs-os', formatShortUtc(xsAz?.lastDrawDate)],
    ['/results/ca/powerball', formatShortUtc(pbCa?.lastDrawDate)],
    ['/results/ny', formatShortUtc(maxDateByState.get('ny'))],
    ['/results/fl', formatShortUtc(maxDateByState.get('fl'))],
    ['/results/tx', formatShortUtc(maxDateByState.get('tx'))],
    ['/results/on', formatShortUtc(maxDateByState.get('on'))],
    ['/results/au-nsw', formatShortUtc(maxDateByState.get('au-nsw'))],
    ['/results/uk', formatShortUtc(maxDateByState.get('uk'))],
    ['/results/nz', formatShortUtc(maxDateByState.get('nz'))],
    ['/results/za', formatShortUtc(maxDateByState.get('za'))],
    ['/results/ng', formatShortUtc(maxDateByState.get('ng'))],
  ];

  const liveChecks = [];
  for (let i = 0; i < routeTargets.length; i += 4) {
    const chunk = routeTargets.slice(i, i + 4);
    const resChunk = await Promise.all(chunk.map(([p, exp]) => fetchPageCheck(p, exp)));
    liveChecks.push(...resChunk);
  }
  const behindLiveSite = liveChecks.filter((c) => c.matchesDb === false || c.status !== 200 || c.staleNextDraw);

  const report = {
    checkedAtUtc: new Date().toISOString(),
    baseUrl: BASE_URL,
    ...(syncSummary ? { syncSummary } : {}),
    dbSummary: {
      totalStates: states.length,
      totalGames: games.length,
      activeGames,
      fresh0to3d,
      attention4to7d,
      stale8to60d,
      retiredOrEmpty,
      updatedLast24h,
      mostRecentDrawIso,
    },
    byCountry,
    staleActiveGames: staleActiveGames.slice(0, 30),
    liveSiteChecks: liveChecks,
    alerts: {
      staleActiveCount: staleActiveGames.length,
      routesBehindDbOrError: behindLiveSite,
    },
  };

  console.log(JSON.stringify(report, null, 2));
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error('Live check failed:', err.message);
  process.exit(1);
});
