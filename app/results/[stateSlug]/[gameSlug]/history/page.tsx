import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, Calendar, TrendingUp } from 'lucide-react';
import { getStateLotteryDetails } from '@/lib/stateLotteryInfo';
import { getGameData, resolveAliases } from '@/lib/getGameData';
import { buildGameKeywords, formatDrawSummaryLine, getCountryKeywordBundle } from '@/lib/seoKeywords';
import { shouldIndexGameSubtabs } from '@/lib/seoIndexing';
import GameChartAnalytics from '@/components/GameChartAnalytics';
import GameSubNav from '@/components/GameSubNav';
import RecentDrawsSummary from '@/components/RecentDrawsSummary';
import ChartImagePreview from '@/components/ChartImagePreview';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import AfterContentAd from '@/components/ads/AfterContentAd';
import SidebarAd from '@/components/ads/SidebarAd';

export const dynamic = 'auto';
export const revalidate = 60;

export async function generateMetadata({ params }: { params: Promise<{ stateSlug: string; gameSlug: string }> }) {
    const { stateSlug, gameSlug } = await params;
    const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);

    const data = await getGameData(resolvedState, resolvedGame);
    if (!data) return { title: 'History Not Found' };

    const currentYear = new Date().getFullYear();
    const stateDetails = getStateLotteryDetails(resolvedState);
    const bundle = getCountryKeywordBundle(data.state.country, resolvedState, data.state.name);
    const recent2 = (data.history || []).slice(0, 2).map((h: any) => formatDrawSummaryLine(h)).filter(Boolean);

    const title = `${data.state.name} ${data.game.name} Past Winning Numbers (${currentYear})`;
    const rawDesc = `${data.state.name} ${data.game.name} past winning numbers (${bundle.operatorShort}): ${recent2.length > 0 ? recent2.join('; ') + '. ' : ''}Full ${currentYear} draw dates & archive.`;
    const description = rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}...` : rawDesc;
    const canonicalUrl = `https://allusalottery.com/results/${resolvedState}/${resolvedGame}/history`;
    const ogImageUrl = `https://allusalottery.com/results/${resolvedState}/${resolvedGame}/opengraph-image`;
    const hasNumbers = Array.isArray(data.game.numbers) && data.game.numbers.length > 0;
    const lastDrawMs = data.game.lastDrawDate ? new Date(data.game.lastDrawDate).getTime() : 0;
    const isActiveDraw = hasNumbers && lastDrawMs >= Date.now() - 60 * 24 * 60 * 60 * 1000;
    const hasSufficientArchive = Array.isArray(data.history) && data.history.length >= 3;
    const canIndex = isActiveDraw && hasSufficientArchive && shouldIndexGameSubtabs(resolvedState, resolvedGame);

    return {
        title,
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        // Index all unique state/country draw archives + canonical multi-state hubs; noindex secondary multi-state clones
        robots: canIndex ? { index: true, follow: true } : { index: false, follow: true },
        keywords: buildGameKeywords({
            stateName: data.state.name,
            stateSlug: resolvedState,
            country: data.state.country,
            gameName: data.game.name,
            gameSlug: resolvedGame,
            year: currentYear,
        }),
        openGraph: {
            title,
            description,
            url: canonicalUrl,
            images: [{ url: ogImageUrl, width: 1200, height: 630, alt: `${data.state.name} ${data.game.name} Past Draw History` }],
            type: 'website',
            siteName: 'All USA Lottery',
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [ogImageUrl],
        }
    };
}

export default async function GameHistoryPage({ params }: { params: Promise<{ stateSlug: string; gameSlug: string }> }) {
    const { stateSlug, gameSlug } = await params;
    const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);

    if (resolvedState !== stateSlug || resolvedGame !== gameSlug) {
        redirect(`/results/${resolvedState}/${resolvedGame}/history`);
    }

    const data = await getGameData(resolvedState, resolvedGame);
    if (!data) notFound();

    const { state, game, history } = data;
    const stateDetails = getStateLotteryDetails(state.slug);
    const currentYear = new Date().getFullYear();

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://allusalottery.com' },
            { '@type': 'ListItem', 'position': 2, 'name': `${state.name} Lottery`, 'item': `https://allusalottery.com/results/${state.slug}` },
            { '@type': 'ListItem', 'position': 3, 'name': `${game.name}`, 'item': `https://allusalottery.com/results/${state.slug}/${game.slug}` },
            { '@type': 'ListItem', 'position': 4, 'name': 'Past History', 'item': `https://allusalottery.com/results/${state.slug}/${game.slug}/history` }
        ]
    };

    const dateModifiedIso = game.lastDrawDate ? new Date(game.lastDrawDate).toISOString() : new Date().toISOString();
    const datasetSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        'name': `${state.name} ${game.name} Past Results ${currentYear} Archive`,
        'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/history`,
        'dateModified': dateModifiedIso,
        'primaryImageOfPage': {
            '@type': 'ImageObject',
            'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`,
            'width': 1200,
            'height': 630
        },
        'mainEntity': {
            '@type': 'Dataset',
            'name': `${state.name} ${game.name} Historical Draw Archive`,
            'description': `Complete verified past draw dates and winning numbers for ${state.name} ${game.name} (${currentYear}).`,
            'temporalCoverage': `${currentYear}-01-01/..`,
            'dateModified': dateModifiedIso,
            'isAccessibleForFree': true
        }
    };

    const newsArticleSchema = {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        'headline': `${state.name} ${game.name} Past Winning Numbers & ${currentYear} Draw Archive`,
        'description': `Complete verified ${state.name} ${game.name} past winning numbers and draw dates for ${currentYear}.`,
        'image': [`https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`],
        'datePublished': dateModifiedIso,
        'dateModified': dateModifiedIso,
        'mainEntityOfPage': `https://allusalottery.com/results/${state.slug}/${game.slug}/history`,
        'author': { '@type': 'Organization', 'name': 'All USA Lottery', 'url': 'https://allusalottery.com' },
        'publisher': {
            '@type': 'Organization',
            'name': 'All USA Lottery',
            'logo': { '@type': 'ImageObject', 'url': 'https://allusalottery.com/apple-icon.png' }
        }
    };

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': [
            {
                '@type': 'Question',
                'name': `How far back does the ${state.name} ${game.name} past results archive go?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `You can browse verified ${state.name} ${game.name} winning numbers across ${currentYear} by selecting any month or searching specific numbers in the archive table above.`
                }
            },
            {
                '@type': 'Question',
                'name': `Where can I check overdue and hot numbers for ${state.name} ${game.name}?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `Switch to the 2026 Visual Chart tab (/results/${state.slug}/${game.slug}/chart) to inspect overdue pending digits, monthly frequency grids, and weekly breakdowns.`
                }
            }
        ]
    };

    return (
        <div className="flex flex-col xl:flex-row justify-between items-center xl:items-start gap-6 xl:gap-8 px-4 sm:px-6 xl:px-8 py-12 w-full max-w-[1760px] mx-auto">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(datasetSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />

            {/* Left Sidebar */}
            <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm mb-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
                    <SidebarAd />
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto space-y-8">
                {/* 3-Tab Section Navigation */}
                <GameSubNav stateSlug={state.slug} gameSlug={game.slug} currentSection="history" />

                <div className="mb-8">
                    <Link href={`/results/${state.slug}/${game.slug}`} className="text-slate-400 hover:text-[#0f172a] text-xs font-bold uppercase tracking-widest mb-4 inline-flex items-center gap-1 transition-colors">
                        <ChevronLeft size={14} className="text-[#f59e0b]" /> LATEST {game.name.toUpperCase()} DRAW
                    </Link>
                    <h1 className="text-[24px] sm:text-4xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight leading-[1.15] mb-4">
                        {state.name} {game.name} Past Results &amp; Draw History Archive
                    </h1>
                    <p className="text-slate-500 font-normal text-sm sm:text-base max-w-3xl leading-relaxed min-h-[68px] sm:min-h-[48px]">
                        Explore full verified past winning numbers for {state.name} {game.name} from {currentYear} and prior years. Filter by year, month, or search specific numbers.
                    </p>
                </div>

                {/* SSR Text Summary of Recent Draws (Optimized for Google SERP Snippets like Texas Lottery) */}
                <RecentDrawsSummary
                    gameName={game.name}
                    stateSlug={state.slug}
                    gameSlug={game.slug}
                    history={history}
                    maxItems={6}
                    showArchiveLink={false}
                />

                {/* Before Content Ad */}
                <BeforeContentAd />

                {/* History Archive Table (Opens on table view) */}
                <div className="mb-12">
                    <GameChartAnalytics 
                        initialHistory={history} 
                        gameName={game.name}
                        gameSlug={game.slug}
                        stateName={state.name}
                        gameId={game._id} 
                        cutoffDate={data.cutoffDate} 
                        defaultTab="table"
                    />
                </div>

                {/* After Content Ad */}
                <AfterContentAd />

                {/* Downloadable Visual Archive Preview Card for Google Images */}
                <ChartImagePreview
                    imageSrc={`/results/${state.slug}/${game.slug}/opengraph-image`}
                    altText={`${state.name} ${game.name} Past Winning Numbers & ${currentYear} Archive Chart`}
                    title={`${state.name} ${game.name} ${currentYear} History Card`}
                    caption={`${state.name} ${game.name} Past Draw History & Verified ${currentYear} Results Card`}
                    downloadFileName={`${state.slug}-${game.slug}-history-${currentYear}.png`}
                    priority={false}
                />

                {/* SEO Guide for History Searchers */}
                <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 space-y-4">
                    <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
                        How to Search Past {game.name} Winning Numbers
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        Our complete {state.name} {game.name} database stores verified historical draws. You can filter results above by selecting a specific year or month, or type your favorite numbers into the search bar to check how many times they have been drawn.
                    </p>
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap gap-4 text-xs font-bold text-slate-500">
                        <span>🎯 Claim Deadline: {stateDetails.claimPeriod}</span>
                        <span>💰 State Tax Rate: {stateDetails.stateTaxRate}</span>
                        <span>🔒 Anonymity: {stateDetails.anonymity}</span>
                    </div>
                </div>
            </main>

            {/* Right Sidebar */}
            <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm mb-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
                    <SidebarAd />
                </div>
            </aside>
        </div>
    );
}
