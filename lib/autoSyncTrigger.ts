import { after } from 'next/server';
import { scrapeStateFromLotteryUsa } from '@/lib/scrapers/lotteryUsaScraper';
import {
  syncOfficialMegaMillions,
  syncOfficialMillionaireForLife,
  syncOfficialPowerball,
  syncOfficialPowerballXsOs,
} from '@/lib/scrapers/officialNationalScraper';

/** All 47 US states & territories rotated cleanly across two 5-minute slots. */
export const US_STATE_BATCHES: string[][] = [
  ['az', 'ca', 'fl', 'tx', 'ny', 'ar', 'co', 'ct', 'dc', 'de', 'ga', 'wy', 'il', 'nc', 'pa', 'oh', 'ia', 'id', 'in', 'ks', 'ky', 'la', 'ma', 'md'],
  ['mi', 'nj', 'va', 'wa', 'tn', 'me', 'mn', 'mo', 'ms', 'mt', 'nd', 'ne', 'nh', 'nm', 'ok', 'or', 'pr', 'ri', 'sc', 'sd', 'vt', 'wi', 'wv'],
];

const STATE_SYNC_COOLDOWN_MS = 5 * 60 * 1000;
const GLOBAL_NATIONAL_COOLDOWN_MS = 5 * 60 * 1000;

interface AutoSyncStore {
  stateTimestamps: Map<string, number>;
  inFlight: Set<string>;
}

function getStore(): AutoSyncStore {
  const g = globalThis as unknown as { __allUsaAutoSyncStore?: AutoSyncStore };
  if (!g.__allUsaAutoSyncStore) {
    g.__allUsaAutoSyncStore = {
      stateTimestamps: new Map<string, number>(),
      inFlight: new Set<string>(),
    };
  }
  return g.__allUsaAutoSyncStore;
}

function canRunTask(key: string, cooldownMs: number): boolean {
  if (process.env.NEXT_PHASE === 'phase-production-build') return false;
  if (typeof after !== 'function') return false;

  const store = getStore();
  if (store.inFlight.has(key)) return false;

  const last = store.stateTimestamps.get(key) || 0;
  return Date.now() - last >= cooldownMs;
}

function markStarted(key: string) {
  const store = getStore();
  store.inFlight.add(key);
  store.stateTimestamps.set(key, Date.now());
}

function markFinished(key: string) {
  getStore().inFlight.delete(key);
}

async function runNationalSyncQuiet() {
  if (!canRunTask('__national__', GLOBAL_NATIONAL_COOLDOWN_MS)) return;
  markStarted('__national__');
  try {
    await Promise.all([
      syncOfficialPowerball({ skipRevalidate: true }),
      syncOfficialMegaMillions({ skipRevalidate: true }),
      syncOfficialMillionaireForLife({ skipRevalidate: true }),
      syncOfficialPowerballXsOs({ skipRevalidate: true }),
    ]);
  } catch (err) {
    console.error('Background national sync error:', err);
  } finally {
    markFinished('__national__');
  }
}

/**
 * Schedules a non-blocking post-response sync for a US state (max once every 5 minutes per state).
 * Runs inside Next.js `after()` on dynamic routes so TTFB and Core Web Vitals are unaffected.
 */
export function triggerBackgroundStateSync(stateSlug: string, country?: string) {
  const cleanSlug = (stateSlug || '').toLowerCase().trim();
  if (!cleanSlug) return;

  const isUsState = !country || country.toLowerCase() === 'us';
  const needState = isUsState && canRunTask(`state:${cleanSlug}`, STATE_SYNC_COOLDOWN_MS);
  const needNational = canRunTask('__national__', GLOBAL_NATIONAL_COOLDOWN_MS);

  if (!needState && !needNational) return;

  if (needState) markStarted(`state:${cleanSlug}`);

  try {
    after(async () => {
      try {
        const tasks: Promise<unknown>[] = [];
        if (needState) {
          tasks.push(scrapeStateFromLotteryUsa(cleanSlug, { skipRevalidate: true }));
        }
        if (needNational) {
          tasks.push(runNationalSyncQuiet());
        }
        await Promise.all(tasks);
      } catch (err) {
        console.error(`Background sync error for state ${cleanSlug}:`, err);
      } finally {
        if (needState) markFinished(`state:${cleanSlug}`);
      }
    });
  } catch (_) {
    if (needState) markFinished(`state:${cleanSlug}`);
  }
}
