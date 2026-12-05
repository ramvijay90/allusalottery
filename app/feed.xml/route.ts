import connectToDatabase from '@/lib/db';
import Game from '@/models/Game';
import { cleanJackpot } from '@/lib/getGameData';

export const revalidate = 900;

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = 'https://allusalottery.com';
  let games: any[] = [];

  try {
    await connectToDatabase();
    const activeCutoff = new Date(Date.now() - 45 * 24 * 60 * 60 * 1000);
    games = await Game.find({
      numbers: { $exists: true, $not: { $size: 0 } },
      lastDrawDate: { $gte: activeCutoff },
    })
      .select('name slug stateSlug lastDrawDate updatedAt numbers powerBall jackpot')
      .sort({ lastDrawDate: -1, updatedAt: -1 })
      .limit(35)
      .lean();
  } catch (e) {
    console.error('Failed to build RSS feed:', e);
  }

  const latestBuildDate = games[0]?.lastDrawDate
    ? new Date(games[0].lastDrawDate).toUTCString()
    : new Date().toUTCString();

  const itemsXml = games
    .map((game) => {
      const url = `${baseUrl}/results/${game.stateSlug}/${game.slug}`;
      const drawDate = game.lastDrawDate ? new Date(game.lastDrawDate) : new Date();
      const dateStr = drawDate.toLocaleDateString('en-US', {
        timeZone: 'UTC',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      const nums = Array.isArray(game.numbers) ? game.numbers.join('-') : '';
      const pb = game.powerBall ? ` (${game.powerBall})` : '';
      const jp = cleanJackpot(game.jackpot);
      const title = `${game.name} Winning Numbers (${dateStr}) - ${game.stateSlug.toUpperCase()}`;
      const desc = `Official ${game.name} result for ${dateStr}: ${nums}${pb}${jp ? ` | Est. Jackpot: ${jp}` : ''}. View prize payouts & 2026 statistical chart.`;

      return `
  <item>
    <title>${escapeXml(title)}</title>
    <link>${escapeXml(url)}</link>
    <guid isPermaLink="true">${escapeXml(url)}#${drawDate.toISOString().slice(0, 10)}</guid>
    <description>${escapeXml(desc)}</description>
    <pubDate>${drawDate.toUTCString()}</pubDate>
  </item>`;
    })
    .join('');

  const rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>All USA Lottery - Live Winning Numbers &amp; Global Results</title>
  <link>${baseUrl}</link>
  <description>Official real-time winning numbers, jackpots, and 2026 statistical charts for Powerball, Mega Millions, US states, Canada, UK, Europe, Australia, NZ &amp; Africa.</description>
  <language>en-us</language>
  <lastBuildDate>${latestBuildDate}</lastBuildDate>
  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />${itemsXml}
</channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=900, stale-while-revalidate=1800',
    },
  });
}
