import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Calendar, ArrowRight, Trophy, Search, Sparkles } from 'lucide-react';
import SmartDatePicker from '@/components/SmartDatePicker';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import SidebarAd from '@/components/ads/SidebarAd';
import InFeedAd from '@/components/ads/InFeedAd';
import MultiplexAd from '@/components/ads/MultiplexAd';
import {
  getAvailableDrawDates,
  getResultsByDate,
  getYesterdayUtcDateStr,
} from '@/lib/resultsByDate';

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Yesterday's Lottery Results & Winning Numbers | AllUSALottery",
  description:
    "Check yesterday's verified US, Canada, UK, Europe & Australia lottery results. View winning Powerball, Mega Millions, Pick 3 & Pick 4 numbers by date.",
  keywords: [
    'yesterday lottery results',
    'yesterday winning numbers',
    'yesterday powerball numbers',
    'yesterday mega millions numbers',
    'pick 3 yesterday results',
    'pick 4 yesterday results',
    'lottery results by date',
  ],
  alternates: {
    canonical: '/yesterday-results',
  },
  openGraph: {
    title: "Yesterday's Lottery Results & Winning Numbers | AllUSALottery",
    description:
      "Verified winning numbers from yesterday's Powerball, Mega Millions, Pick 3, Pick 4, and international lottery draws.",
    type: 'website',
    url: '/yesterday-results',
  },
};

function formatHumanDate(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00.000Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export default async function YesterdayResultsPage() {
  const yesterdayStr = getYesterdayUtcDateStr();
  const [availableDates, initialDraws] = await Promise.all([
    getAvailableDrawDates(45),
    getResultsByDate(yesterdayStr, { deduplicateMultiState: true, limit: 180 }),
  ]);

  let activeDate = yesterdayStr;
  let draws = initialDraws;
  if (draws.length === 0 && availableDates.length > 0 && availableDates[0] !== yesterdayStr) {
    activeDate = availableDates[0];
    draws = await getResultsByDate(activeDate, { deduplicateMultiState: true, limit: 180 });
  }

  const displayHumanDate = formatHumanDate(activeDate);

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://allusalottery.com' },
      { '@type': 'ListItem', position: 2, name: 'Live Results', item: 'https://allusalottery.com/live-results' },
      { '@type': 'ListItem', position: 3, name: "Yesterday's Results", item: 'https://allusalottery.com/yesterday-results' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: "How do I check yesterday's lottery winning numbers?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: "All verified US state and international lottery draws completed yesterday are listed above. Use the interactive calendar picker to inspect any date over the past 45 days or check Pick 3 / Pick 4 STRAIGHT & BOX combinations via Lottery Search.",
        },
      },
      {
        '@type': 'Question',
        name: "Why are yesterday's Pick 3 and Pick 4 draws shown alongside Powerball?",
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Daily state games such as Pick 3, Pick 4, Cash 3, and Play 4 clear midday and evening every single day, while Powerball, Mega Millions, and Lotto Max draw on scheduled evenings.',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* Dark Hero Header */}
      <section className="bg-[#0f172a] text-white py-12 px-4 border-b border-white/10">
        <div className="max-w-5xl mx-auto space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-slate-400 flex items-center gap-2">
            <Link href="/" className="hover:text-[#f59e0b]">Home</Link>
            <span>/</span>
            <Link href="/live-results" prefetch={false} className="hover:text-[#f59e0b]">Live Results</Link>
            <span>/</span>
            <span className="text-white">Yesterday&apos;s Results</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/15 border border-amber-400/25 text-[#f59e0b] text-xs font-black uppercase tracking-widest">
            <Calendar size={14} />
            <span>{displayHumanDate}</span>
          </div>

          <h1 className="text-[28px] sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Yesterday&apos;s Lottery Results &amp; <span className="text-[#f59e0b]">Winning Numbers</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Verified numbers from yesterday&apos;s official lottery drawings ({draws.length} verified draws archived for{' '}
            <strong className="text-white">{activeDate}</strong>). Need an earlier date or Pick 3 / Pick 4 STRAIGHT &amp; BOX check?
          </p>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <Link
              href="/live-results"
              prefetch={false}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-black transition-colors"
            >
              <span>Today&apos;s Live Feed</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/search?tab=check"
              prefetch={false}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#0f172a] text-xs sm:text-sm font-black transition-colors"
            >
              <Search size={14} />
              <span>Check My Numbers / Pick 3</span>
            </Link>
            <Link
              href="/calculator"
              prefetch={false}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-black transition-colors"
            >
              <Sparkles size={14} className="text-[#f59e0b]" />
              <span>Tax Calculator</span>
            </Link>
          </div>
        </div>
      </section>

      <div className="flex flex-col xl:flex-row justify-between items-start gap-6 xl:gap-8 px-4 sm:px-6 xl:px-8 py-10 max-w-[1760px] mx-auto">
        <aside className="w-full xl:w-80 shrink-0 xl:sticky xl:top-24 space-y-6">
          <SmartDatePicker availableDates={availableDates} selectedDate={activeDate} />
          <div className="hidden xl:block bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
            <SidebarAd />
          </div>
        </aside>

        <main className="flex-1 w-full min-w-0 max-w-5xl space-y-6">
          <BeforeContentAd />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-2xl border border-slate-200 px-5 py-3.5 shadow-xs">
            <div className="flex items-center gap-2">
              <Trophy size={18} className="text-[#f59e0b]" />
              <h2 className="text-base sm:text-lg font-black text-[#0f172a]">
                Drawings for {displayHumanDate}
              </h2>
            </div>
            <span className="text-xs font-black text-slate-500 uppercase tracking-wider">
              {draws.length} Games Verified
            </span>
          </div>

          {draws.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draws.map((draw, idx) => (
                <React.Fragment key={`${draw.stateSlug}-${draw.gameSlug}-${idx}`}>
                  <article className="bg-white rounded-3xl border border-slate-200 hover:border-[#f59e0b]/60 p-5 shadow-xs transition-all flex flex-col justify-between gap-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-[#f59e0b]">
                          {draw.stateName} • {draw.country}
                        </span>
                        <h3 className="text-lg font-black text-[#0f172a] leading-snug mt-0.5">
                          <Link
                            href={`/results/${draw.stateSlug}/${draw.gameSlug}`}
                            prefetch={false}
                            className="hover:text-[#f59e0b] transition-colors"
                          >
                            {draw.gameName}
                          </Link>
                        </h3>
                      </div>
                      {draw.jackpot && (
                        <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-[11px] font-black shrink-0">
                          {draw.jackpot}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {draw.numbers.map((num, nIdx) => (
                        <span
                          key={`${draw.gameSlug}-n-${nIdx}`}
                          className="w-9 h-9 rounded-full bg-slate-50 border border-slate-200 text-[#0f172a] font-black text-sm flex items-center justify-center shadow-xs"
                        >
                          {num}
                        </span>
                      ))}
                      {draw.bonusTokens.map((b, bIdx) => (
                        <span
                          key={`${draw.gameSlug}-b-${bIdx}`}
                          className="w-9 h-9 rounded-full bg-red-600 text-white font-black text-sm flex items-center justify-center shadow-xs"
                        >
                          {b}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs font-bold">
                      <Link
                        href={`/results/${draw.stateSlug}/${draw.gameSlug}/chart`}
                        prefetch={false}
                        className="text-slate-500 hover:text-[#0f172a]"
                      >
                        Frequency Chart
                      </Link>
                      <Link
                        href={`/results/${draw.stateSlug}/${draw.gameSlug}`}
                        prefetch={false}
                        className="text-[#0f172a] hover:text-[#f59e0b] font-black inline-flex items-center gap-1"
                      >
                        <span>Full Payouts &amp; History</span>
                        <ArrowRight size={13} />
                      </Link>
                    </div>
                  </article>

                  {(idx === 3 || idx === 9) && (
                    <div className="md:col-span-2">
                      <InFeedAd />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-base font-black text-[#0f172a]">
                No drawings archived for {activeDate}.
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Select any highlighted draw date on the calendar or browse our real-time live results hub.
              </p>
              <Link
                href="/live-results"
                prefetch={false}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f172a] text-[#f59e0b] text-xs font-black"
              >
                <span>Open Live Results</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          )}

          <MultiplexAd />
        </main>

        <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
            <SidebarAd />
          </div>
        </aside>
      </div>
    </div>
  );
}
