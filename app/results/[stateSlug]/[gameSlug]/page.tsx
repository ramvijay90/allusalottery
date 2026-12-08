import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { Calendar, ChevronLeft, ChevronRight, TrendingUp, Zap, Building2, Landmark, Clock, ShieldCheck, DollarSign, Award, ExternalLink } from 'lucide-react';
import GameChartAnalytics from '@/components/GameChartAnalytics';
import ChartImagePreview from '@/components/ChartImagePreview';
import LotteryChartNavigation from '@/components/LotteryChartNavigation';
import GameSubNav from '@/components/GameSubNav';
import RecentDrawsSummary from '@/components/RecentDrawsSummary';
import GameStatsSummary from '@/components/GameStatsSummary';
import SaveGameButton from '@/components/SaveGameButton';
import LiveDrawAutoRefresh from '@/components/LiveDrawAutoRefresh';
import JackpotTaxCalculator from '@/components/JackpotTaxCalculator';
import MultiplexAd from '@/components/ads/MultiplexAd';
import SidebarAd from '@/components/ads/SidebarAd';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import AfterContentAd from '@/components/ads/AfterContentAd';
import { getStateLotteryDetails } from '@/lib/stateLotteryInfo';
import { getGameData, resolveAliases, cleanJackpot } from '@/lib/getGameData';
import { extractCleanBonusTokens } from '@/lib/lotteryStatistics';
import { buildGameKeywords, formatDrawSummaryLine, getCountryKeywordBundle } from '@/lib/seoKeywords';
import { estimateCashOptionLabel, getGamePayoutAndSchedule } from '@/lib/gamePayoutsAndSchedule';
import { shouldIndexGameHub } from '@/lib/seoIndexing';
import { triggerBackgroundStateSync } from '@/lib/autoSyncTrigger';

// Cache responses for 1 minute (ISR) to keep live draws fresh and server CPU near 0
export const revalidate = 60;

function getCountrySeoContext(country?: string, stateSlug?: string) {
  const c = (country || 'US').toLowerCase();
  const s = (stateSlug || '').toLowerCase();
  if (c === 'new zealand') {
    return {
      countryCode: 'NZ',
      currency: 'NZD',
      ticketPrice: '1.50',
      federalNote: 'New Zealand Inland Revenue (IRD) does not tax casual lotto prize winnings.',
    };
  }
  if (c === 'africa' || c === 'south africa') {
    if (s === 'ng') {
      return {
        countryCode: 'NG',
        currency: 'NGN',
        ticketPrice: '100.00',
        federalNote: 'Nigeria National Lottery prize payouts are exempt from withholding tax for individual ticket winners.',
      };
    }
    return {
      countryCode: 'ZA',
      currency: 'ZAR',
      ticketPrice: '5.00',
      federalNote: 'South African Revenue Service (SARS) exempts non-professional National Lottery payouts from income tax.',
    };
  }
  if (c === 'australia') {
    return {
      countryCode: 'AU',
      currency: 'AUD',
      ticketPrice: '1.40',
      federalNote: 'Australian Taxation Office (ATO) treats lottery jackpots as tax-free windfalls.',
    };
  }
  if (c === 'canada') {
    return {
      countryCode: 'CA',
      currency: 'CAD',
      ticketPrice: '5.00',
      federalNote: 'Canada Revenue Agency (CRA) does not tax lottery prize winnings.',
    };
  }
  if (c === 'europe') {
    const isUk = s.startsWith('uk');
    return {
      countryCode: isUk ? 'GB' : (s === 'ie' ? 'IE' : s === 'es' || s === 'es-cat' ? 'ES' : s === 'it' ? 'IT' : s === 'fr' ? 'FR' : 'DE'),
      currency: isUk ? 'GBP' : 'EUR',
      ticketPrice: isUk ? '2.00' : '2.50',
      federalNote: 'Subject to national lottery commission prize distribution rules in the issuing country.',
    };
  }
  return {
    countryCode: 'US',
    currency: 'USD',
    ticketPrice: '2.00',
    federalNote: 'Federal tax withholding of 24% applies to prizes exceeding $5,000 for US citizens.',
  };
}

export async function generateMetadata({ params }: { params: Promise<{ stateSlug: string, gameSlug: string }> }) {
    const { stateSlug, gameSlug } = await params;
    const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);
    const data = await getGameData(resolvedState, resolvedGame);
    if (!data) return { title: 'Game Not Found' };

    const currentYear = new Date().getFullYear();
    const stateDetails = getStateLotteryDetails(resolvedState);
    const bundle = getCountryKeywordBundle(data.state.country, resolvedState, data.state.name);
    const isMultiState = ['powerball', 'megamillions', 'mega-millions', 'lotto-america', 'millionaire-for-life', 'cash-4-life', 'lucky-for-life', 'lotto-max', 'canada-lotto-6-49', 'daily-grand', 'lottomax', 'euro-millions', 'euromillions', 'euro-jackpot', 'eurojackpot', 'nz-powerball', 'nz-lotto', 'nz-keno', 'sa-powerball', 'sa-lotto', 'sa-daily-lotto', 'ng-mega-jackpot'].includes(data.game.slug.toLowerCase());
    const hasNumbers = Array.isArray(data.game.numbers) && data.game.numbers.length > 0;

    const shortDrawDate = data.game.lastDrawDate
        ? new Date(data.game.lastDrawDate).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric' })
        : `${currentYear}`;

    // SERP-optimized KL-style title with live draw date for higher CTR
    const title = isMultiState
        ? `${data.state.name} ${data.game.name} Winning Numbers (${shortDrawDate}) | ${currentYear} Chart`
        : `${data.state.name} ${data.game.name} Winning Numbers (${shortDrawDate}) & Chart`;
    const cleanJp = cleanJackpot(data.game.jackpot);
    const latestLine = hasNumbers
        ? `${data.game.numbers.slice(0, 7).join('-')}${data.game.powerBall ? ` (${data.game.powerBall})` : ''}`
        : '';
    const payoutInfo = getGamePayoutAndSchedule(resolvedGame, data.game.name, resolvedState, data.state.country);
    // Keep SERP meta description crisp under ~155 chars so key numbers & jackpot never truncate
    const rawDesc = `${data.state.name} ${data.game.name} (${shortDrawDate}): ${latestLine || 'Live results'}${cleanJp ? ` • ${cleanJp}` : ''}. ${payoutInfo.drawDaysTime} payouts, tax & ${currentYear} chart.`;
    const description = rawDesc.length > 158 ? `${rawDesc.slice(0, 155).trimEnd()}...` : rawDesc;
    const canonicalUrl = `https://allusalottery.com/results/${resolvedState}/${resolvedGame}`;
    const ogImageUrl = `https://allusalottery.com/results/${resolvedState}/${resolvedGame}/opengraph-image`;

    const lastDrawMs = data.game.lastDrawDate ? new Date(data.game.lastDrawDate).getTime() : 0;
    const isActiveDraw = hasNumbers && lastDrawMs >= Date.now() - 60 * 24 * 60 * 60 * 1000;
    const hasSufficientArchive = Array.isArray(data.history) && data.history.length >= 3;
    const canIndexGame = isActiveDraw && hasSufficientArchive && shouldIndexGameHub(resolvedState, resolvedGame);

    return {
        title,
        description,
        alternates: {
            canonical: canonicalUrl,
        },
        robots: canIndexGame
            ? { index: true, follow: true }
            : { index: false, follow: true },
        keywords: [
            ...buildGameKeywords({
                stateName: data.state.name,
                stateSlug: resolvedState,
                country: data.state.country,
                gameName: data.game.name,
                gameSlug: resolvedGame,
                year: currentYear,
            }),
            ...payoutInfo.seoKeywordBoosters,
        ],
        openGraph: {
            title,
            description,
            url: canonicalUrl,
            images: [
                {
                    url: ogImageUrl,
                    width: 1200,
                    height: 630,
                    alt: `${data.state.name} ${data.game.name} Winning Numbers Chart ${currentYear}`,
                }
            ],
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

export default async function GamePage({ params }: { params: Promise<{ stateSlug: string, gameSlug: string }> }) {
    const { stateSlug, gameSlug } = await params;
    const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);

    // If an alias was used (e.g. /results/ontario/lottomax), redirect to canonical (/results/on/lotto-max)
    if (resolvedState !== stateSlug || resolvedGame !== gameSlug) {
        redirect(`/results/${resolvedState}/${resolvedGame}`);
    }

    const data = await getGameData(resolvedState, resolvedGame);

    if (!data) {
        notFound();
    }

    const { state, game, history, siblingGames } = data;
    triggerBackgroundStateSync(state.slug, state.country);
    const stateDetails = getStateLotteryDetails(state.slug);
    const countrySeo = getCountrySeoContext(state.country, state.slug);
    const payoutInfo = getGamePayoutAndSchedule(game.slug, game.name, state.slug, state.country);
    const cashOptionEstimate = payoutInfo.supportsCashOption ? estimateCashOptionLabel(cleanJackpot(game.jackpot)) : null;
    const siblingSlugSet = new Set((siblingGames || []).map((sg: any) => String(sg.slug || '').toLowerCase()));
    const bonusTokens = extractCleanBonusTokens(game.powerBall || game.bonusBall);
    const hasDrawDate = Boolean(game.lastDrawDate);
    const formattedLastDraw = hasDrawDate
        ? new Date(game.lastDrawDate).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        : 'Pending Official Draw';

    const nowUtc = new Date();
    const todayUtcStartMs = Date.UTC(nowUtc.getUTCFullYear(), nowUtc.getUTCMonth(), nowUtc.getUTCDate());
    const parsedNextDraw = game.nextDrawDate ? new Date(game.nextDrawDate) : null;
    const hasValidUpcomingNextDraw = Boolean(
        parsedNextDraw && !isNaN(parsedNextDraw.getTime()) && parsedNextDraw.getTime() >= todayUtcStartMs
    );
    const nextDrawShortLabel = hasValidUpcomingNextDraw
        ? parsedNextDraw!.toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })
        : payoutInfo.drawDaysTime;
    const nextDrawLongLabel = hasValidUpcomingNextDraw
        ? parsedNextDraw!.toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        : payoutInfo.drawDaysTime;

    const currentYear = new Date().getFullYear();
    const isMultiState = ['powerball', 'megamillions', 'lotto-america', 'cash-4-life', 'lucky-for-life', 'lottomax', 'euro-millions', 'euromillions', 'euro-jackpot', 'eurojackpot', 'nz-powerball', 'nz-lotto', 'sa-powerball', 'sa-lotto', 'ng-mega-jackpot'].includes(game.slug.toLowerCase());
    const pageH1 = isMultiState
        ? `${state.name} ${game.name} Winning Numbers & Results ${currentYear}`
        : `${state.name} ${game.name} Winning Numbers Today`;

    // BreadcrumbList JSON-LD Schema
    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        'itemListElement': [
            {
                '@type': 'ListItem',
                'position': 1,
                'name': 'Home',
                'item': 'https://allusalottery.com'
            },
            {
                '@type': 'ListItem',
                'position': 2,
                'name': `${state.name} Lottery`,
                'item': `https://allusalottery.com/results/${state.slug}`
            },
            {
                '@type': 'ListItem',
                'position': 3,
                'name': `${game.name} Results`,
                'item': `https://allusalottery.com/results/${state.slug}/${game.slug}`
            }
        ]
    };

    // FAQPage JSON-LD Schema for Google Rich Snippets
    const faqSchema = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': [
            {
                '@type': 'Question',
                'name': `What are today's ${state.name} ${game.name} winning numbers?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': game.numbers && game.numbers.length > 0
                        ? `The most recent winning numbers for ${state.name} ${game.name} drawn on ${formattedLastDraw} are ${game.numbers.join(', ')}${game.powerBall ? ` with bonus ball ${game.powerBall}` : ''}.`
                        : `Winning numbers for ${state.name} ${game.name} are updated live immediately after the official drawing.`
                }
            },
            {
                '@type': 'Question',
                'name': `What is the lottery tax rate on winnings in ${state.name}?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `In ${state.name}, the tax withholding rate is ${stateDetails.stateTaxRate}. ${countrySeo.federalNote}`
                }
            },
            {
                '@type': 'Question',
                'name': `How long do I have to claim ${game.name} tickets in ${state.name}?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `Winning ${game.name} tickets in ${state.name} must be claimed within ${stateDetails.claimPeriod}.`
                }
            },
            {
                '@type': 'Question',
                'name': `Can ${state.name} lottery winners remain anonymous?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `${stateDetails.anonymity}.`
                }
            },
            {
                '@type': 'Question',
                'name': `When is the next ${game.name} drawing?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `The next scheduled drawing is ${nextDrawLongLabel}. Ticket sales close at ${stateDetails.ticketSalesCutoff}. Estimated jackpot is ${game.jackpot || 'announced prior to drawing'}.`
                }
            },
            {
                '@type': 'Question',
                'name': `How can I check past ${game.name} winning numbers and draw charts?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `You can view complete 365-day past draw history, monthly result galleries, weekly day-of-week breakdown, and overdue pending numbers directly in the interactive 2026 chart on this page.`
                }
            },
            {
                '@type': 'Question',
                'name': `Which ${game.name} numbers are currently overdue?`,
                'acceptedAnswer': {
                    '@type': 'Answer',
                    'text': `Switch to the 'Pending Numbers' tab on the chart above to analyze which numbers have not been drawn for the longest period.`
                }
            }
        ]
    };

    // Schema.org WebPage + Dataset + NewsArticle JSON-LD (freshness + Google Dataset/Images discovery)
    const dateModifiedIso = game.lastDrawDate ? new Date(game.lastDrawDate).toISOString() : new Date().toISOString();
    const newsArticleSchema = {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        'headline': `${state.name} ${game.name} Winning Numbers (${formattedLastDraw})${cleanJackpot(game.jackpot) ? ` - ${cleanJackpot(game.jackpot)} Jackpot` : ''}`,
        'description': `Official ${state.name} ${game.name} results for ${formattedLastDraw}: ${(game.numbers || []).join(', ')}${game.powerBall ? ` + ${game.powerBall}` : ''}.`,
        'image': [`https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`],
        'datePublished': dateModifiedIso,
        'dateModified': dateModifiedIso,
        'mainEntityOfPage': `https://allusalottery.com/results/${state.slug}/${game.slug}`,
        'author': { '@type': 'Organization', 'name': 'All USA Lottery', 'url': 'https://allusalottery.com' },
        'publisher': {
            '@type': 'Organization',
            'name': 'All USA Lottery',
            'logo': { '@type': 'ImageObject', 'url': 'https://allusalottery.com/apple-icon.png' }
        }
    };
    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        'name': `${state.name} ${game.name} Result Today & ${currentYear} Chart`,
        'url': `https://allusalottery.com/results/${state.slug}/${game.slug}`,
        'dateModified': dateModifiedIso,
        'primaryImageOfPage': {
            '@type': 'ImageObject',
            'url': `https://allusalottery.com/results/${state.slug}/${game.slug}/opengraph-image`,
            'width': 1200,
            'height': 630
        },
        'mainEntity': {
            '@type': 'Dataset',
            'name': `${state.name} ${game.name} ${currentYear} Winning Numbers & Draw Archive`,
            'description': `Verified ${state.name} ${game.name} winning numbers (${(game.numbers || []).join(', ')}${game.powerBall ? ' +' + game.powerBall : ''}), full ${currentYear} history archive, and frequency chart analytics.`,
            'url': `https://allusalottery.com/results/${state.slug}/${game.slug}`,
            'temporalCoverage': `${currentYear}-01-01/..`,
            'dateModified': dateModifiedIso,
            'isAccessibleForFree': true,
            'creator': {
                '@type': 'Organization',
                'name': 'All USA Lottery',
                'url': 'https://allusalottery.com'
            },
            'spatialCoverage': {
                '@type': 'Place',
                'name': state.name,
                'address': {
                    '@type': 'PostalAddress',
                    'addressRegion': state.name,
                    'addressCountry': countrySeo.countryCode
                }
            }
        }
    };

    return (
        <div className="flex flex-col xl:flex-row justify-between items-center xl:items-start gap-6 xl:gap-8 px-4 sm:px-6 xl:px-8 py-12 w-full max-w-[1760px] mx-auto">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(newsArticleSchema) }}
            />
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Left Sidebar - Desktop Only */}
            <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm mb-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
                    <SidebarAd />
                </div>
            </aside>

            {/* Main Content Column */}
            <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto space-y-8">
                {/* Visual Chart Navigation Hub (Like Klsite) */}
                <LotteryChartNavigation stateSlug={state.slug} gameSlug={game.slug} country={state.country} />

                {/* 3-Tab Section Navigation (Latest, History, Chart) */}
                <GameSubNav stateSlug={state.slug} gameSlug={game.slug} currentSection="main" />

                <div className="mb-12">
                    <Link href={`/results/${state.slug}`} className="text-slate-400 hover:text-[#0f172a] text-xs font-bold uppercase tracking-widest mb-4 inline-flex items-center gap-1 transition-colors">
                        <ChevronLeft size={14} className="text-[#f59e0b]" /> ALL {state.name} RESULTS
                    </Link>
                    <h1 className="text-[26px] sm:text-4xl md:text-5xl font-extrabold text-[#0f172a] tracking-tight leading-[1.15] mb-4">
                        {pageH1}
                    </h1>
                    <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-2 bg-slate-50 border border-slate-100 px-4 py-2 rounded-xl">
                            <Calendar size={16} className="text-[#f59e0b]" />
                            <span suppressHydrationWarning className="text-sm font-bold text-slate-600 uppercase tracking-wide">Next Draw: {nextDrawShortLabel}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-amber-50 border border-amber-100 px-4 py-2 rounded-xl text-amber-900">
                            <TrendingUp size={16} />
                            <span className="text-sm font-black uppercase tracking-widest">Jackpot: {cleanJackpot(game.jackpot) || 'Pending'}</span>
                        </div>
                    </div>

                    {/* Favorite Pin, Standing Ticket Checker & Live Auto-Refresh */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                        <SaveGameButton
                            stateSlug={state.slug}
                            gameSlug={game.slug}
                            stateName={state.name}
                            gameName={game.name}
                            latestNumbers={(game.numbers || []).filter((n: string) => n && n.trim().length > 0 && !/^official$/i.test(n.trim()))}
                            latestBonusTokens={bonusTokens}
                            jackpot={cleanJackpot(game.jackpot)}
                            drawDateStr={formattedLastDraw}
                        />
                        <LiveDrawAutoRefresh />
                    </div>
                </div>

                {/* Latest Result Hero Card - Instant Pure SSR LCP Card */}
                <div className="relative bg-gradient-to-br from-[#0a1128] via-[#102046] to-[#050b18] text-white rounded-[32px] p-6 sm:p-10 md:p-12 shadow-2xl mb-8 overflow-hidden border border-white/10 text-center">
                    <div className="relative z-10 flex flex-col items-center">
                        {/* Gold State Badge */}
                        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-black uppercase tracking-[0.2em] mb-3 shadow-sm">
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span>{state.name} Official Lottery</span>
                        </div>
                        
                        {/* Title & Subtitle */}
                        <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight mb-2">
                            {game.name} Winning Numbers
                        </h2>
                        <p className="text-xs sm:text-sm text-blue-200/80 font-medium mb-8 max-w-xl">
                            Official Draw Results & 365-Day Archive • {state.name}
                        </p>
                        
                        {/* Number Balls - Perfectly Proportioned Squircles & Circular Powerball */}
                        <div className="flex flex-wrap gap-2.5 sm:gap-3.5 md:gap-4 items-center justify-center mb-8">
                            {game.numbers.filter((num: string) => num && num.trim().length > 0 && !/^official$/i.test(num.trim())).map((num: string, idx: number) => (
                                <span
                                    key={idx}
                                    className="min-w-12 h-12 sm:min-w-16 sm:h-16 md:min-w-20 md:h-20 px-3 rounded-2xl md:rounded-[22px] bg-white text-[#0f172a] text-xl sm:text-3xl md:text-4xl font-black flex items-center justify-center shadow-[0_10px_25px_rgba(0,0,0,0.35)] border border-slate-100 hover:scale-105 transition-transform shrink-0"
                                >
                                    {num}
                                </span>
                            ))}
                            {bonusTokens.map((bTok: string, idx: number) => (
                                <div key={`pb-${idx}`} className="relative group shrink-0">
                                    <div className="absolute inset-0 bg-red-600 blur-xl opacity-60 rounded-full animate-pulse"></div>
                                    <span className="relative min-w-12 h-12 sm:min-w-16 sm:h-16 md:min-w-20 md:h-20 px-2 aspect-square rounded-full bg-gradient-to-br from-red-500 to-red-700 text-white text-xl sm:text-3xl md:text-4xl font-black flex items-center justify-center shadow-[0_10px_30px_rgba(220,38,38,0.6)] border-3 md:border-4 border-white animate-pulse shrink-0 whitespace-nowrap overflow-hidden">
                                        {bTok}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {/* Interactive Pill Indicators (Jackpot, Verification, Rules) */}
                        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-8">
                            {cleanJackpot(game.jackpot) && (
                                <div className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-sm">
                                    <span>💰</span>
                                    <span>Jackpot: {cleanJackpot(game.jackpot)}</span>
                                </div>
                            )}
                            <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-slate-200 text-xs font-bold">
                                Official Numbers
                            </div>
                            <div className="px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-slate-200 text-xs font-bold">
                                Draw Schedule
                            </div>
                            <div className="px-3.5 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                Verified Results
                            </div>
                        </div>
                        
                        {/* Official Verification Footer Bar */}
                        <div className="w-full pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                            <div className="flex items-center gap-2">
                                <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Official Draw Date:</span>
                                <span suppressHydrationWarning className="text-white font-black text-sm sm:text-base">
                                    {formattedLastDraw}
                                </span>
                            </div>
                            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                                <span>Verified Against State Gazette</span>
                            </div>
                        </div>
                    </div>

                    {/* Ambient Radial Lights */}
                    <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(59,130,246,0.16)_0%,transparent_70%)] pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.12)_0%,transparent_70%)] pointer-events-none"></div>
                </div>

                {/* Before Content Ad (Placed directly after high-intent winning numbers for 0 LCP interference & strong viewability) */}
                <BeforeContentAd />

                {/* Visual Image Preview & Printable Download for Google Discover / Images (Klsite Style) */}
                <ChartImagePreview
                    imageSrc={`/results/${state.slug}/${game.slug}/opengraph-image`}
                    altText={`${state.name} ${game.name} Winning Numbers Chart 2026 - Official Drawing`}
                    title={`${state.name} ${game.name} Chart 2026`}
                    downloadFileName={`${state.slug}-${game.slug}-chart-2026.png`}
                />

                {/* History & Interactive Winning Chart Section */}
                <div className="mb-12">
                    <GameChartAnalytics 
                        initialHistory={history} 
                        gameName={game.name}
                        gameSlug={game.slug}
                        stateName={state.name}
                        gameId={game._id} 
                        cutoffDate={data.cutoffDate} 
                    />
                </div>

                {/* After Content Ad */}
                <AfterContentAd />

                {/* SSR Text Summary of Recent Draws for SERP Snippets */}
                <RecentDrawsSummary
                    gameName={game.name}
                    stateSlug={state.slug}
                    gameSlug={game.slug}
                    history={history}
                    maxItems={10}
                    showArchiveLink={true}
                />

                {/* SSR Statistical Snapshot (Last 20 & 100 Draws Hot/Cold, Due Ratios, Pattern Benchmarks) */}
                <div className="mt-8">
                    <GameStatsSummary
                        stateName={state.name}
                        gameName={game.name}
                        gameSlug={game.slug}
                        history={history}
                    />
                </div>

                {/* SEO Text, Prize Payouts/Odds, State Rules, Cross-Links & Frequently Asked Questions */}
                <div className="mt-12 space-y-8">
                    {/* Prize Payout Tiers, Odds, Draw Schedule & Companion Schemes (USA Today & Lottery Post Style) */}
                    <section aria-label={`${game.name} Prize Payouts and Odds`} className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100 space-y-6">
                        <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-black">
                                    <Award size={20} />
                                </div>
                                <div>
                                    <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
                                        {game.name} Prize Payouts, Odds &amp; Draw Schedule
                                    </h2>
                                    <p className="text-xs text-slate-500 font-medium">
                                        Official tier breakdown, multiplier rules &amp; next draw times for {state.name}
                                    </p>
                                </div>
                            </div>
                            {payoutInfo.overallOdds && (
                                <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-black uppercase tracking-wider">
                                    Overall Odds: {payoutInfo.overallOdds}
                                </span>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                                    Drawing Schedule &amp; Cash Option
                                </div>
                                <div className="text-sm font-bold text-slate-900">{payoutInfo.drawDaysTime}</div>
                                {cashOptionEstimate && (
                                    <div className="text-xs font-extrabold text-amber-700 mt-1">{cashOptionEstimate}</div>
                                )}
                                <p className="text-[11px] text-slate-500 mt-1">{payoutInfo.cutoffNote}</p>
                            </div>
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="text-[11px] font-black uppercase tracking-wider text-slate-400 mb-1">
                                    Multiplier &amp; Companion Draw Rules
                                </div>
                                <div className="text-sm font-bold text-slate-800">{payoutInfo.multiplierNote}</div>
                                {payoutInfo.relatedVariants.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2.5">
                                        {payoutInfo.relatedVariants.map((rv) => {
                                            const targetHref = siblingSlugSet.has(rv.slug.toLowerCase())
                                                ? `/results/${state.slug}/${rv.slug}`
                                                : `/search?q=${encodeURIComponent(rv.label)}`;
                                            return (
                                                <Link
                                                    key={rv.slug}
                                                    href={targetHref}
                                                    rel={siblingSlugSet.has(rv.slug.toLowerCase()) && shouldIndexGameHub(state.slug, rv.slug) ? undefined : 'nofollow'}
                                                    prefetch={false}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-black transition-colors"
                                                >
                                                    <span>{rv.label}</span>
                                                    <span className="opacity-70">({rv.badge}) &rarr;</span>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="overflow-x-auto rounded-2xl border border-slate-200">
                            <table className="w-full text-left border-collapse text-xs sm:text-sm">
                                <thead className="bg-[#0f172a] text-white">
                                    <tr>
                                        <th className="py-3 px-4 font-black uppercase tracking-wider">Match</th>
                                        <th className="py-3 px-4 font-black uppercase tracking-wider">Prize / Payout</th>
                                        <th className="py-3 px-4 font-black uppercase tracking-wider text-right">Winning Odds</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {payoutInfo.tiers.map((tier, idx) => (
                                        <tr key={idx} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                                            <td className="py-2.5 px-4 font-bold text-slate-900">{tier.match}</td>
                                            <td className="py-2.5 px-4 font-black text-emerald-700">
                                                {tier.prize}
                                                {tier.multiplierEligible ? ' *' : ''}
                                            </td>
                                            <td className="py-2.5 px-4 font-medium text-slate-600 text-right">{tier.odds}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Interactive After-Tax Cash & Annuity Payout Calculator */}
                    <div className="mb-10">
                        <JackpotTaxCalculator
                            defaultPrize={cleanJackpot(game.jackpot) || undefined}
                            defaultStateSlug={state.slug}
                            gameName={game.name}
                            country={(state as any).country}
                            showStateSelector={true}
                        />
                    </div>

                    {/* State-Specific Claim & Tax Rules Guide (High E-E-A-T Unique Content) */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
                        <div className="flex items-center gap-3 pb-4 mb-6 border-b border-slate-100">
                            <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-[#f59e0b] flex items-center justify-center font-black">
                                <Landmark size={20} />
                            </div>
                            <div>
                                <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
                                    {state.name} Lottery Rules, State Taxes & Claim Guidelines
                                </h2>
                                <p className="text-xs text-slate-500 font-medium">Official state regulations for {game.name} ticket holders</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                                    <DollarSign size={14} className="text-emerald-500" />
                                    <span>State Tax Withholding</span>
                                </div>
                                <div className="text-sm font-bold text-slate-800">
                                    {stateDetails.stateTaxRate}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">{countrySeo.federalNote}</p>
                            </div>

                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                                    <Clock size={14} className="text-amber-500" />
                                    <span>Ticket Claim Period</span>
                                </div>
                                <div className="text-sm font-bold text-slate-800">
                                    {stateDetails.claimPeriod}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">Unclaimed prizes revert to the state education and general revenue funds.</p>
                            </div>

                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                                    <ShieldCheck size={14} className="text-blue-500" />
                                    <span>Winner Anonymity</span>
                                </div>
                                <div className="text-sm font-bold text-slate-800">
                                    {stateDetails.anonymity}
                                </div>
                                <p className="text-[11px] text-slate-500 mt-1">Rules are governed by {state.name} open public records legislation.</p>
                            </div>

                            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4">
                                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400 mb-1">
                                    <Building2 size={14} className="text-purple-500" />
                                    <span>Headquarters & Sales Cutoff</span>
                                </div>
                                <div className="text-sm font-bold text-slate-800">
                                    {stateDetails.headquarters} • Cutoff {stateDetails.ticketSalesCutoff}
                                </div>
                                <div className="mt-1">
                                    <a 
                                        href={stateDetails.website} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-[11px] text-[#f59e0b] hover:underline font-bold inline-flex items-center gap-1"
                                    >
                                        Visit Official State Lottery Portal <ExternalLink size={10} />
                                    </a>
                                </div>
                            </div>
                        </div>

                        <div className="text-slate-600 text-sm leading-relaxed space-y-3 pt-2">
                            <p>
                                <strong>{state.name} {game.name} Overview &amp; Draw Archive:</strong>{' '}
                                {game.name} is drawn on a <strong>{payoutInfo.drawDaysTime}</strong> schedule
                                {payoutInfo.overallOdds ? <> with overall odds of winning any prize at <strong>{payoutInfo.overallOdds}</strong></> : ''}.{' '}
                                Our archive tracks <strong>{history.length} verified draws</strong> for {state.name} {game.name}
                                {history.length > 1 && history[history.length - 1]?.date ? (
                                    <> spanning back to {new Date(history[history.length - 1].date).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' })}</>
                                ) : ''}, with top prize tiers listed at <strong>{payoutInfo.tiers[0]?.prize || 'official commission jackpot levels'}</strong>.
                            </p>
                            <p>
                                When you play <strong>{game.name}</strong> in {state.name}, drawings are conducted under strict regulatory supervision ({stateDetails.stateTaxRate} statutory state withholding; {stateDetails.claimPeriod} claim window). Always sign the back of your paper ticket immediately upon purchase to establish legal ownership before claiming.
                            </p>
                        </div>
                    </div>

                    {/* Sibling Games Cross-Linking Hub (Internal Link Equity for Googlebot) */}
                    {siblingGames && siblingGames.length > 0 && (
                        <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
                            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
                                <div>
                                    <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
                                        More {state.name} Lottery Results Today
                                    </h2>
                                    <p className="text-xs text-slate-500 font-medium">Explore live winning numbers, draw archives, and charts for all {state.name} games</p>
                                </div>
                                <Link 
                                    href={`/results/${state.slug}`}
                                    prefetch={false}
                                    className="hidden sm:inline-flex items-center gap-1 text-xs font-bold text-[#f59e0b] hover:text-[#d97706] uppercase tracking-wider"
                                >
                                    View All {state.name} Games &rarr;
                                </Link>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                                {siblingGames.map((sib: any) => (
                                    <Link 
                                        key={sib.slug} 
                                        href={`/results/${state.slug}/${sib.slug}`}
                                        rel={shouldIndexGameHub(state.slug, sib.slug) ? undefined : 'nofollow'}
                                        prefetch={false}
                                        className="group p-4 rounded-2xl bg-slate-50 hover:bg-slate-100/80 border border-slate-100 transition-all hover:shadow-md flex flex-col justify-between"
                                    >
                                        <div>
                                            <div className="text-xs font-black text-slate-400 uppercase tracking-wider mb-1">
                                                {state.name}
                                            </div>
                                            <h3 className="text-base font-black text-slate-900 group-hover:text-[#f59e0b] transition-colors line-clamp-1">
                                                {sib.name}
                                            </h3>
                                        </div>
                                        <div className="mt-3 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs font-bold text-slate-500">
                                            <span>{sib.jackpot || 'Results & Charts'}</span>
                                            <ChevronRight size={14} className="text-[#f59e0b] group-hover:translate-x-1 transition-transform" />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Frequently Asked Questions */}
                    <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-slate-100">
                        <h2 className="text-2xl font-black text-[#0f172a] mb-6 pb-3 border-b border-slate-100 flex items-center gap-2">
                            <span>❓</span> Frequently Asked Questions ({game.name} • {state.name})
                        </h2>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> What are today&apos;s winning numbers for {state.name} {game.name}?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    The latest winning numbers drawn on {formattedLastDraw} are <strong>{(game.numbers || []).join(' - ') || 'Pending'}</strong>{game.powerBall ? ` with bonus ball ${game.powerBall}` : ''}.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> What is the lottery tax rate on winnings in {state.name}?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    In {state.name}, the tax withholding rate is <strong>{stateDetails.stateTaxRate}</strong>. {countrySeo.federalNote}
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> How long do I have to claim {game.name} prizes in {state.name}?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    Winning tickets must be claimed within <strong>{stateDetails.claimPeriod}</strong>. Prizes not claimed before the deadline are returned to the state lottery trust fund.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> Can {state.name} lottery winners remain anonymous?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    {stateDetails.anonymity}. Consult with an attorney or financial advisor before claiming large jackpot awards.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> When is the next {state.name} {game.name} drawing?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    The next scheduled drawing date is {game.nextDrawDate ? new Date(game.nextDrawDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'announced by the state lottery'}. Ticket sales close at approximately {stateDetails.ticketSalesCutoff}.
                                </p>
                            </div>
                            <div className="space-y-2">
                                <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                                    <span className="text-[#f59e0b] font-black">Q.</span> How do I check past {game.name} results and frequency charts?
                                </h3>
                                <p className="text-sm text-slate-600 pl-6 leading-relaxed">
                                    Use the 365-day history table above to browse previous winning numbers, draw dates, and jackpot payouts. You can also switch between the Monthly Chart, Weekly Breakdown, and Overdue Pending Numbers tabs to study frequency patterns.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Multiplex Ad Section */}
                <MultiplexAd />
            </main>

            {/* Right Sidebar - Desktop Only */}
            <aside className="hidden lg:block w-72 shrink-0 sticky top-24 self-start space-y-6">
                <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm mb-6">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
                    <SidebarAd />
                </div>
                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-[#0f172a] font-bold text-center">
                    Check your tickets carefully! Good luck!
                </div>
            </aside>
        </div>
    );
}
