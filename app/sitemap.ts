import { MetadataRoute } from 'next';
import connectToDatabase from '@/lib/db';
import State from '@/models/State';
import Game from '@/models/Game';
import Result from '@/models/Result';
import { CATEGORIES } from '@/lib/lotteryCategories';
import { shouldIndexGameHub, shouldIndexStateHub } from '@/lib/seoIndexing';

export const revalidate = 3600; // Cache sitemap for 1 hour to prevent DB connection spikes

const STATIC_RELEASE_DATE = new Date('2026-12-05T00:00:00Z');

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://allusalottery.com';

  let latestGlobalDraw = STATIC_RELEASE_DATE;
  let stateEntries: MetadataRoute.Sitemap = [];
  let gameEntries: MetadataRoute.Sitemap = [];
  let subtabEntries: MetadataRoute.Sitemap = [];

  try {
    await connectToDatabase();

    const activeCutoff = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);

    // Query active non-retired games + verified Result counts (>= 3 draws prevents thin stubs in sitemap)
    const [games, drawCounts] = await Promise.all([
      Game.find({
        numbers: { $exists: true, $not: { $size: 0 } },
        lastDrawDate: { $gte: activeCutoff },
      })
        .select('_id stateSlug slug lastDrawDate')
        .lean(),
      Result.aggregate([{ $group: { _id: '$gameId', count: { $sum: 1 } } }]),
    ]);
    const drawCountMap = new Map<string, number>((drawCounts as any[]).map((c) => [String(c._id), Number(c.count || 0)]));

    const stateLatestMap = new Map<string, Date>();
    for (const g of games as any[]) {
      const d = g.lastDrawDate ? new Date(g.lastDrawDate) : STATIC_RELEASE_DATE;
      if (d > latestGlobalDraw) latestGlobalDraw = d;
      const prev = stateLatestMap.get(g.stateSlug);
      if (!prev || d > prev) stateLatestMap.set(g.stateSlug, d);
    }

    // Add primary State / Province hubs with >= 1 active populated game
    const states = await State.find().select('slug').lean();
    stateEntries = (states as any[])
      .map((state) => {
        if (!shouldIndexStateHub(state.slug)) return null;
        const stateLastMod = stateLatestMap.get(state.slug);
        if (!stateLastMod) return null;
        return {
          url: `${baseUrl}/results/${state.slug}`,
          lastModified: stateLastMod,
          changeFrequency: 'daily' as const,
          priority: 0.9,
        };
      })
      .filter(Boolean) as MetadataRoute.Sitemap;

    // Submit ONLY canonical primary multi-state hubs + unique state/country games (>= 3 draws)
    for (const game of games as any[]) {
      const totalDraws = drawCountMap.get(String(game._id)) || 0;
      if (totalDraws < 3) continue;
      if (!shouldIndexGameHub(game.stateSlug, game.slug)) continue;

      const lastMod = game.lastDrawDate ? new Date(game.lastDrawDate) : STATIC_RELEASE_DATE;
      const hubUrl = `${baseUrl}/results/${game.stateSlug}/${game.slug}`;
      gameEntries.push({
        url: hubUrl,
        lastModified: lastMod,
        changeFrequency: 'daily',
        priority: 0.85,
      });

      subtabEntries.push(
        {
          url: `${hubUrl}/chart`,
          lastModified: lastMod,
          changeFrequency: 'daily',
          priority: 0.8,
        },
        {
          url: `${hubUrl}/history`,
          lastModified: lastMod,
          changeFrequency: 'daily',
          priority: 0.75,
        }
      );
    }
  } catch (error) {
    console.error('Failed to generate sitemap items from DB:', error);
  }

  const coreEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}`,
      lastModified: latestGlobalDraw,
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/live-results`,
      lastModified: latestGlobalDraw,
      changeFrequency: 'always',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/yesterday-results`,
      lastModified: latestGlobalDraw,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/calculator`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'monthly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/schedule`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/lucky-number-generator`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/search`,
      lastModified: latestGlobalDraw,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    ...CATEGORIES.map((cat) => ({
      url: `${baseUrl}/lucky-number-generator/${cat.id}`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    {
      url: `${baseUrl}/guides/how-to-claim-lottery-anonymously`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: STATIC_RELEASE_DATE,
      changeFrequency: 'yearly',
      priority: 0.3,
    },
  ];

  return [...coreEntries, ...stateEntries, ...gameEntries, ...subtabEntries];
}
