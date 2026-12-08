import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { ChevronLeft, BarChart3, Sparkles } from 'lucide-react';
import { getStateLotteryDetails } from '@/lib/stateLotteryInfo';
import { getGameData, resolveAliases, cleanJackpot } from '@/lib/getGameData';
import { buildGameKeywords, getCountryKeywordBundle } from '@/lib/seoKeywords';
import { shouldIndexGameSubtabs } from '@/lib/seoIndexing';
import GameChartAnalytics from '@/components/GameChartAnalytics';
import GameStatsSummary from '@/components/GameStatsSummary';
import GameSubNav from '@/components/GameSubNav';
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
    if (!data) return { title: 'Chart Not Found' };

    const currentYear = new Date().getFullYear();
    const stateDetails = getStateLotteryDetails(resolvedState);
    const bundle = getCountryKeywordBundle(data.state.country, resolvedState, data.state.name);

    const title = `${data.state.name} ${data.game.name} Chart ${currentYear} | Hot, Cold & Overdue`;
    const rawDesc = `Official ${currentYear} ${data.state.name} ${data.game.name} chart (${bundle.operatorShort}): monthly draws, weekly trends & overdue pending numbers.`;
    const description = rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}...` : rawDesc;
    const canonicalUrl = `https://allusalottery.com/results/${resolvedState}/${resolvedGame}/chart`;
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
        // Index all unique state/country charts + primary canonical multi-state hubs; noindex secondary multi-state clones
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
            images: [{ url: ogImageUrl, width: 1200, height: 630, alt: `${data.state.name} ${data.game.name} 2026 Lottery Chart` }],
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

export default async function GameChartPage({ params }: { params: Promise<{ stateSlug: string; gameSlug: string }> }) {
    const { stateSlug, gameSlug } = await params;
    const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);

    if (resolvedState !== stateSlug || resolvedGame !== gameSlug) {
        redirect(`/results/${resolvedState}/${resolvedGame}/chart`);
    }

    const data = await getGameData(resolvedState, resolvedGame);
    if (!data) notFound();

    const { state, game, history } = data;
    const currentYear = new Date().getFullYear();

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': 'https://allusalottery.com' },
            { '@type': 'ListItem', 'position': 2, 'name': `${state.name} Lottery`, 'item': `https://allusalottery.com/results/${state.slug}` },
            { '@type': 'ListItem', 'position': 3, 'name': `${game.name}`, 'item': `https://allusalottery.com/results/${state.slug}/${game.slug}` },
            { '@type': 'ListItem', 'position': 4, 'name': '2026 Chart', 'item': `https://allusalottery.com/results/${state.slug}/${game.slug}/chart` }
        ]
    };

    const dateModifiedIso = game.lastDrawDate ? new Date(game.lastDrawDate).toISOString() : new Date().toISOString();
    const datasetSchema = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        'name': `${state.name} ${game.name} Chart ${currentYear} | Monthly & Overdue`,
        'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/chart`,
        'dateModified': dateModifiedIso,
        'primaryImageOfPage': {
            '@type': 'ImageObject',
            'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`,
            'width': 1200,
            'height': 630
        },
        'mainEntity': {
            '@type': 'Dataset',
            'name': `${state.name} ${game.name} ${currentYear} Frequency & Overdue Chart`,
            'description': `Monthly result gallery, weekly weekday trends, hot/cold frequency counts, and overdue pending numbers for ${state.name} ${game.name} (${currentYear}).`,
            'temporalCoverage': `${currentYear}-01-01/..`,
            'dateModified': dateModifiedIso,
            'isAccessibleForFree': true
        }
    };

    const imageSchema = {
        '@context': 'https://schema.org',
        '@type': 'ImageObject',
        'contentUrl': `https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`,
        'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`,
        'name': `${state.name} ${game.name} ${currentYear} Lottery Chart`,
        'caption': `${state.name} ${game.name} ${currentYear} Visual Chart & Hot/Cold Trends`,
        'description': `Downloadable ${state.name} ${game.name} ${currentYear} winning number chart with overdue pending digits.`
    };

    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': [
            {
                '@type': 'Question',
                'name': `How to read the ${state.name} ${game.name} ${currentYear} monthly & overdue chart?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `Use the Monthly Calendar tab to inspect every draw in ${currentYear}, Weekly Chart to compare day-of-week repeats, and Pending Numbers to find the longest-overdue digits.`
                }
            },
            {
                '@type': 'Question',
                'name': `Can I download the ${state.name} ${game.name} ${currentYear} chart image?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `Yes. Click Download on the verified 1200x630 chart card above to save a PNG snapshot or share it directly to WhatsApp.`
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
                dangerouslySetInnerHTML={{ __html: JSON.stringify(imageSchema) }}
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
                <GameSubNav stateSlug={state.slug} gameSlug={game.slug} currentSection="chart" />

                <div className="mb-8">
                    <Link href={`/results/${state.slug}/${game.slug}`} className="text-slate-400 hover:text-[#0f172a] text-xs font-bold uppercase tracking-widest mb-4 inline-flex items-center gap-1 transition-colors">
                        <ChevronLeft size={14} className="text-[#f59e0b]" /> LATEST {game.name.toUpperCase()} DRAW
                    </Link>
                    <h1 className="text-[24px] sm:text-4xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight leading-[1.15] mb-4">
                        {state.name} {game.name} 2026 Visual Chart &amp; Number Analytics
                    </h1>
                    <p className="text-slate-500 font-normal text-sm sm:text-base max-w-3xl leading-relaxed min-h-[68px] sm:min-h-[48px]">
                        Comprehensive interactive 2026 lottery charts for {state.name} {game.name}. Study monthly winning patterns, day-of-week frequencies, hot vs cold digits, and overdue pending numbers.
                    </p>
                </div>

                {/* Printable Visual Card Preview */}
                <ChartImagePreview
                    imageSrc={`/results/${state.slug}/${game.slug}/opengraph-image`}
                    altText={`${state.name} ${game.name} 2026 Visual Chart`}
                    title={`${state.name} ${game.name} Chart 2026`}
                    downloadFileName={`${state.slug}-${game.slug}-chart-2026.png`}
                    priority={true}
                />

                {/* Before Content Ad */}
                <BeforeContentAd />

                {/* Interactive Chart (Opens on monthly calendar tab) */}
                <div className="mb-12">
                    <GameChartAnalytics 
                        initialHistory={history} 
                        gameName={game.name}
                        gameSlug={game.slug}
                        stateName={state.name}
                        gameId={game._id} 
                        cutoffDate={data.cutoffDate} 
                        defaultTab="monthly"
                    />
                </div>

                {/* Statistical Snapshot Summary */}
                <GameStatsSummary
                    stateName={state.name}
                    gameName={game.name}
                    gameSlug={game.slug}
                    history={history}
                />

                {/* Distinct SEO Chart Methodology Guide */}
                <section className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 space-y-3">
                    <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
                        How to Analyze {state.name} {game.name} {currentYear} Frequency &amp; Pending Charts
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                        Unlike raw draw logs on the <Link href={`/results/${state.slug}/${game.slug}/history`} className="text-amber-700 font-bold underline underline-offset-4">past history archive</Link>, this {state.name} {game.name} chart calculates rolling 10–100 draw heat maps, due ratios, odd/even balance splits, and weekday patterns to help players spot overdue numbers at a glance.
                    </p>
                </section>

                {/* After Content Ad */}
                <AfterContentAd />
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
