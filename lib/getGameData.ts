import { cache } from 'react';
import connectToDatabase from '@/lib/db';
import State from '@/models/State';
import Game from '@/models/Game';
import Result from '@/models/Result';
import { STATE_ALIASES, GAME_ALIASES, resolveAliases } from '@/lib/slugAliases';

export { STATE_ALIASES, GAME_ALIASES, resolveAliases };

export function cleanJackpot(jackpotStr?: string): string {
  if (!jackpotStr) return '';
  let text = jackpotStr.trim();
  if (!text || text.toLowerCase() === 'official' || text.toLowerCase() === 'official result') return '';

  text = text.replace(/^CAS(?=\d)/i, 'CA$');

  const caMatch = text.match(/(?:CA\s?\$?|CAD\s?\$?)\s*[\d,.]+\s*(?:Trillion|Billion|Million|Thousand)/i);
  if (caMatch && caMatch[0].length >= 3) {
    let res = caMatch[0].trim();
    if (/^CA(?!\$)/i.test(res)) res = res.replace(/^CA/i, 'CA$');
    return res;
  }

  const regionalMatch = text.match(/(?:US\s?\$?|AU\s?\$?|NZ\s?\$?|ZAR\s?|NGN\s?|₦\s?|R\s?(?=\d)|\$|£|€)\s*[\d,.]+\s*(?:Trillion|Billion|Million|Thousand)?/i);
  if (regionalMatch && regionalMatch[0].length >= 2) {
    return regionalMatch[0].trim();
  }

  const millionMatch = text.match(/[\d,.]+\s*(?:Trillion|Billion|Million|Thousand)/i);
  if (millionMatch) {
    return `$${millionMatch[0].trim()}`;
  }

  return text.length > 18 ? text.slice(0, 16) + '...' : text;
}

export const getGameData = cache(async (stateSlug: string, gameSlug: string) => {
    await connectToDatabase();
    const state = await State.findOne({ slug: stateSlug }).lean();
    if (!state) return null;

    const game = await Game.findOne({ stateSlug, slug: gameSlug }).lean();
    if (!game) return null;

    const isTopGame = !!game.jackpot || 
                      ['powerball', 'megamillions', 'lottomax', 'powerball-australia', 'oz-lotto', 'nz-powerball', 'nz-lotto', 'sa-powerball', 'sa-lotto', 'ng-mega-jackpot'].includes(game.slug.toLowerCase()) ||
                      game.name.match(/Powerball|Mega Millions|Lotto Max|Oz Lotto|NZ Lotto|SA Lotto|Mega Jackpot/i);

    let cutoffDate: Date;
    if (isTopGame) {
      cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - 365);
    } else {
      cutoffDate = new Date('2026-01-01T00:00:00Z');
    }

    let history = await Result.find({
        gameId: game._id,
        date: { $gte: cutoffDate }
    })
        .sort({ date: -1 })
        .limit(100)
        .lean();

    if (history.length === 0) {
        history = await Result.find({
            gameId: game._id
        })
            .sort({ date: -1 })
            .limit(100)
            .lean();
    }

    const allStateGames = await Game.find({ stateSlug })
        .select('name slug lastDrawDate numbers jackpot')
        .sort({ name: 1 })
        .lean();

    // Rotate sibling links deterministically around the current game while prioritizing unique local state games
    // so later-alphabet games (Pick 3/4, Lotto Texas, Take 5, Treasure Hunt) receive equal internal link flow.
    const currentIdx = Math.max(0, allStateGames.findIndex((g: any) => g.slug === gameSlug));
    const rotated = [
        ...allStateGames.slice(currentIdx + 1),
        ...allStateGames.slice(0, currentIdx),
    ].filter((g: any) => g.slug !== gameSlug);
    const localPrimary = rotated.filter((g: any) => !GAME_ALIASES[String(g.slug)] && !['powerball', 'mega-millions', 'powerball-double-play', 'powerball-xs-os', 'millionaire-for-life', 'lotto-america'].includes(String(g.slug)));
    const multiStateRest = rotated.filter((g: any) => !localPrimary.includes(g));
    const siblingGames = [...localPrimary, ...multiStateRest].slice(0, 12);

    const initialHistoryData = history.length > 0 
        ? history 
        : (game.numbers && game.numbers.length > 0 ? [{
            date: game.lastDrawDate ? new Date(game.lastDrawDate).toISOString() : new Date().toISOString(),
            numbers: game.numbers,
            jackpot: game.jackpot || '',
            powerBall: game.powerBall || game.bonusBall || ''
        }] : []);

    return {
        state: JSON.parse(JSON.stringify(state)),
        game: JSON.parse(JSON.stringify(game)),
        history: JSON.parse(JSON.stringify(initialHistoryData)),
        siblingGames: JSON.parse(JSON.stringify(siblingGames)),
        cutoffDate: cutoffDate.toISOString()
    };
});
