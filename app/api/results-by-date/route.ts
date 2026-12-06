import { NextRequest, NextResponse } from 'next/server';
import connectToDatabase from '@/lib/db';
import Game from '@/models/Game';
import State from '@/models/State';
import { cleanJackpot } from '@/lib/getGameData';
import { extractCleanBonusTokens } from '@/lib/lotteryStatistics';
import { getAvailableDrawDates, getResultsByDate, getYesterdayUtcDateStr } from '@/lib/resultsByDate';

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const favParam = (searchParams.get('favorites') || '').trim();

  // Lightweight live-status check for localStorage-saved favorite games & tickets
  if (favParam) {
    try {
      const pairs = favParam
        .split(',')
        .map((s) => s.trim().toLowerCase().split(':'))
        .filter((p) => p.length === 2 && p[0] && p[1])
        .slice(0, 12);

      if (pairs.length === 0) {
        return NextResponse.json({ games: [] });
      }

      await connectToDatabase();
      const [states, games] = await Promise.all([
        State.find().select('slug name country').lean(),
        Game.find({
          $or: pairs.map(([stateSlug, slug]) => ({ stateSlug, slug })),
        })
          .select('name slug stateSlug numbers powerBall bonusBall jackpot lastDrawDate')
          .lean(),
      ]);

      const stateMap = new Map<string, any>((states as any[]).map((s) => [s.slug, s]));
      const payload = (games as any[]).map((g) => ({
        stateSlug: g.stateSlug,
        gameSlug: g.slug,
        stateName: stateMap.get(g.stateSlug)?.name || g.stateSlug.toUpperCase(),
        gameName: g.name,
        numbers: g.numbers || [],
        bonusTokens: extractCleanBonusTokens(g.powerBall || g.bonusBall),
        jackpot: cleanJackpot(g.jackpot),
        lastDrawDate: g.lastDrawDate ? new Date(g.lastDrawDate).toISOString() : null,
      }));

      return NextResponse.json(
        { games: payload },
        { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120' } }
      );
    } catch (err: any) {
      return NextResponse.json({ games: [], error: err.message }, { status: 500 });
    }
  }

  const requestedDate = (searchParams.get('date') || '').trim() || getYesterdayUtcDateStr();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDate)) {
    return NextResponse.json({ error: 'Invalid date format (expected YYYY-MM-DD)' }, { status: 400 });
  }

  const [draws, availableDates] = await Promise.all([
    getResultsByDate(requestedDate, { deduplicateMultiState: true, limit: 180 }),
    getAvailableDrawDates(45),
  ]);

  return NextResponse.json(
    { date: requestedDate, draws, availableDates },
    { headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' } }
  );
}
