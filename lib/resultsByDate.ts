import connectToDatabase from '@/lib/db';
import Result from '@/models/Result';
import Game from '@/models/Game';
import State from '@/models/State';
import { cleanJackpot } from '@/lib/getGameData';
import { extractCleanBonusTokens } from '@/lib/lotteryStatistics';

export interface DateDrawItem {
  gameName: string;
  gameSlug: string;
  stateSlug: string;
  stateName: string;
  country: string;
  date: string;
  numbers: string[];
  bonusTokens: string[];
  jackpot: string;
}

const HEADLINE_SLUGS = new Set([
  'powerball',
  'mega-millions',
  'lotto-max',
  'canada-lotto-6-49',
  'euromillions',
  'eurojackpot',
  'uk-lotto',
  'powerball-australia',
  'oz-lotto',
  'nz-powerball',
  'sa-powerball',
  'ng-mega-jackpot',
  'superlotto-plus',
  'lotto-texas',
  'lotto-america',
  'millionaire-for-life',
]);

export function getYesterdayUtcDateStr(now: Date = new Date()): string {
  const y = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1));
  return y.toISOString().slice(0, 10);
}

export async function getAvailableDrawDates(daysBack = 45): Promise<string[]> {
  try {
    await connectToDatabase();
    const cutoff = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000);
    const rows = await Result.aggregate([
      { $match: { date: { $gte: cutoff } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date', timezone: 'UTC' } },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: daysBack },
    ]);
    return rows.map((r: any) => String(r._id)).filter(Boolean);
  } catch (err) {
    console.error('Failed to load available draw dates:', err);
    return [];
  }
}

export async function getResultsByDate(
  dateStr: string,
  opts?: { deduplicateMultiState?: boolean; limit?: number }
): Promise<DateDrawItem[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return [];

  try {
    await connectToDatabase();
    const dayStart = new Date(`${dateStr}T00:00:00.000Z`);
    const dayEnd = new Date(`${dateStr}T23:59:59.999Z`);
    if (Number.isNaN(dayStart.getTime())) return [];

    const [states, resultRows] = await Promise.all([
      State.find().select('slug name country').lean(),
      Result.find({ date: { $gte: dayStart, $lte: dayEnd } })
        .select('gameId date numbers powerBall jackpot')
        .sort({ updatedAt: -1 })
        .limit(900)
        .lean(),
    ]);

    if (!resultRows || resultRows.length === 0) return [];

    const gameIds = Array.from(new Set((resultRows as any[]).map((r) => String(r.gameId))));
    const games = await Game.find({ _id: { $in: gameIds } })
      .select('_id name slug stateSlug numbers powerBall bonusBall jackpot')
      .lean();

    const stateMap = new Map<string, any>((states as any[]).map((s) => [s.slug, s]));
    const gameMap = new Map<string, any>((games as any[]).map((g) => [String(g._id), g]));

    const dedupe = opts?.deduplicateMultiState ?? true;
    const seenGameKey = new Set<string>();
    const out: DateDrawItem[] = [];

    for (const r of resultRows as any[]) {
      const g = gameMap.get(String(r.gameId));
      if (!g || !Array.isArray(r.numbers) || r.numbers.length === 0) continue;

      const st = stateMap.get(g.stateSlug);
      const uniqueKey = `${g.stateSlug}|${g.slug}`;
      // For national multi-state draws on yesterday feed, keep primary state clone cleanly once
      if (dedupe && HEADLINE_SLUGS.has(g.slug)) {
        const multiKey = `multi|${g.slug}|${r.numbers.join('-')}`;
        if (seenGameKey.has(multiKey)) continue;
        seenGameKey.add(multiKey);
      } else {
        if (seenGameKey.has(uniqueKey)) continue;
        seenGameKey.add(uniqueKey);
      }

      const rawBonus = r.powerBall || (g.lastDrawDate && new Date(g.lastDrawDate).toISOString().slice(0, 10) === dateStr ? g.bonusBall : '') || '';

      out.push({
        gameName: g.name,
        gameSlug: g.slug,
        stateSlug: g.stateSlug,
        stateName: st?.name || g.stateSlug.toUpperCase(),
        country: st?.country || 'US',
        date: new Date(r.date).toISOString(),
        numbers: r.numbers,
        bonusTokens: extractCleanBonusTokens(rawBonus),
        jackpot: cleanJackpot(r.jackpot || g.jackpot),
      });
    }

    // Headline jackpots first, then US, Canada, UK/EU, AU, NZ, Africa
    out.sort((a, b) => {
      const aHead = HEADLINE_SLUGS.has(a.gameSlug) ? 1 : 0;
      const bHead = HEADLINE_SLUGS.has(b.gameSlug) ? 1 : 0;
      if (aHead !== bHead) return bHead - aHead;
      if (a.country !== b.country) return a.country.localeCompare(b.country);
      return a.stateName.localeCompare(b.stateName) || a.gameName.localeCompare(b.gameName);
    });

    return out.slice(0, opts?.limit ?? 180);
  } catch (err) {
    console.error('Failed to fetch results for date', dateStr, err);
    return [];
  }
}
