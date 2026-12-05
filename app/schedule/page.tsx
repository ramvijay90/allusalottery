import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { Calendar, Clock, Globe2, Ticket, Trophy } from 'lucide-react';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import AfterContentAd from '@/components/ads/AfterContentAd';
import MultiplexAd from '@/components/ads/MultiplexAd';
import SidebarAd from '@/components/ads/SidebarAd';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'USA & Global Lottery Draw Schedule 2026 | Cutoff Times & Days',
  description:
    'Official 2026 lottery draw schedule and ticket cutoff times for Powerball, Mega Millions, US states, Canada Lotto Max, UK, Europe, Australia, NZ & Africa.',
  alternates: {
    canonical: 'https://allusalottery.com/schedule',
  },
  keywords: [
    'lottery draw schedule 2026',
    'powerball drawing time and days',
    'mega millions draw time cutoff',
    'what time does pick 3 draw',
    'lotto max draw schedule canada',
    'euromillions uk lotto draw times',
    'australia powerball oz lotto schedule',
    'us state lottery ticket cutoff times',
  ],
  openGraph: {
    title: 'USA & Global Lottery Draw Schedule 2026 | Cutoff Times & Days',
    description:
      'Complete weekly drawing days, exact draw times, and ticket sales cutoffs across USA, Canada, UK, Europe, Australia, NZ & South Africa.',
    url: 'https://allusalottery.com/schedule',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: '2026 Lottery Draw Schedule & Cutoff Times' }],
    type: 'website',
    siteName: 'All USA Lottery',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'USA & Global Lottery Draw Schedule 2026',
    description: 'Check official draw days, times & ticket cutoffs across 74 USA & global lotteries.',
    images: ['/opengraph-image'],
  },
};

interface ScheduleRow {
  game: string;
  region: string;
  days: string;
  drawTime: string;
  cutoff: string;
  href: string;
  generatorHref?: string;
}

const WEEKLY_SCHEDULE: ScheduleRow[] = [
  { game: 'Powerball & Double Play', region: 'USA (45 States + DC/PR/VI)', days: 'Mon, Wed, Sat', drawTime: '10:59 PM EST', cutoff: '9:00–10:00 PM EST', href: '/results/ca/powerball', generatorHref: '/lucky-number-generator/powerball' },
  { game: 'Mega Millions', region: 'USA (45 States + DC/VI)', days: 'Tue, Fri', drawTime: '11:00 PM EST', cutoff: '9:45–10:45 PM EST', href: '/results/ca/mega-millions', generatorHref: '/lucky-number-generator/mega-millions' },
  { game: 'Lotto America', region: 'USA Multi-State (13 Jurisdictions)', days: 'Mon, Wed, Sat', drawTime: '10:15 PM CST', cutoff: '9:00 PM CST', href: '/results/mn/lotto-america', generatorHref: '/lucky-number-generator/lotto-america' },
  { game: 'Pick 3 / Cash 3 / Daily 3', region: 'All Participating US States', days: 'Daily (Midday & Evening)', drawTime: '12:29–11:20 PM Local', cutoff: '10–15 min prior', href: '/results/az/pick-3', generatorHref: '/lucky-number-generator/pick-3' },
  { game: 'Pick 4 / Cash 4 / Win 4', region: 'All Participating US States', days: 'Daily (Midday & Evening)', drawTime: '12:29–11:20 PM Local', cutoff: '10–15 min prior', href: '/results/fl/pick-4-evening', generatorHref: '/lucky-number-generator/pick-4' },
  { game: 'California SuperLotto Plus', region: 'California (CA Lottery)', days: 'Wed, Sat', drawTime: '7:57 PM PST', cutoff: '7:45 PM PST', href: '/results/ca/superlotto-plus', generatorHref: '/lucky-number-generator/ca-superlotto-plus' },
  { game: 'Lotto Texas', region: 'Texas Lottery', days: 'Mon, Wed, Sat', drawTime: '10:12 PM CST', cutoff: '10:02 PM CST', href: '/results/tx/lotto-texas', generatorHref: '/lucky-number-generator/lotto-texas' },
  { game: 'Florida Lotto & Fantasy 5', region: 'Florida Lottery', days: 'Wed/Sat (Lotto) • Daily (F5)', drawTime: '11:15 PM EST', cutoff: '10:55 PM EST', href: '/results/fl/fantasy-5-evening', generatorHref: '/lucky-number-generator/florida-fantasy-5' },
  { game: 'New York Lotto & Take 5', region: 'NY Lottery', days: 'Wed/Sat (Lotto) • Daily (Take 5)', drawTime: '8:15 PM EST', cutoff: '8:00 PM EST', href: '/results/ny/lotto', generatorHref: '/lucky-number-generator/ny-lotto' },
  { game: 'Canada Lotto Max', region: 'Canada (OLG / BCLC / WCLC / ALC / QC)', days: 'Tue, Fri', drawTime: '10:30 PM EST', cutoff: '10:30 PM Local/EST', href: '/results/on/lotto-max', generatorHref: '/lucky-number-generator/lotto-max' },
  { game: 'Canada Lotto 6/49', region: 'Canada Nationwide', days: 'Wed, Sat', drawTime: '10:30 PM EST', cutoff: '10:30 PM Local/EST', href: '/results/on/canada-lotto-6-49', generatorHref: '/lucky-number-generator/canada-649' },
  { game: 'EuroMillions', region: 'UK, France, Spain, Ireland & Europe', days: 'Tue, Fri', drawTime: '8:45 PM CET (7:45 PM UK)', cutoff: '7:30 PM UK', href: '/results/eu/euromillions', generatorHref: '/lucky-number-generator/euro-millions' },
  { game: 'EuroJackpot', region: 'Germany & 18 European Nations', days: 'Tue, Fri', drawTime: '8:00 PM CET', cutoff: '7:00 PM Local', href: '/results/eu/eurojackpot', generatorHref: '/lucky-number-generator/euro-jackpot' },
  { game: 'UK Lotto & Thunderball', region: 'UK National Lottery', days: 'Wed/Sat (Lotto) • Tue/Wed/Fri/Sat (TB)', drawTime: '8:00 PM GMT', cutoff: '7:30 PM GMT', href: '/results/uk/uk-lotto', generatorHref: '/lucky-number-generator/lotto-uk-eur' },
  { game: 'Australia Powerball & Oz Lotto', region: 'The Lott Australia (All States)', days: 'Thu (PB) • Tue (Oz Lotto)', drawTime: '8:30 PM AEST', cutoff: '7:30 PM AEST', href: '/results/au-nsw/powerball-australia', generatorHref: '/lucky-number-generator/oz-powerball' },
  { game: 'NZ Lotto & Powerball', region: 'MyLotto New Zealand', days: 'Wed, Sat', drawTime: '8:00 PM NZST', cutoff: '7:30 PM NZST', href: '/results/nz/nz-powerball', generatorHref: '/lucky-number-generator/nz-powerball' },
  { game: 'SA PowerBall & Lotto', region: 'Ithuba South Africa', days: 'Tue/Fri (PB) • Wed/Sat (Lotto)', drawTime: '9:00 PM SAST', cutoff: '8:30 PM SAST', href: '/results/za/sa-powerball', generatorHref: '/lucky-number-generator/sa-powerball' },
  { game: 'Nigeria Mega Jackpot', region: 'Nigeria National', days: 'Wed, Sat', drawTime: '9:00 PM WAT', cutoff: '8:30 PM WAT', href: '/results/ng/ng-mega-jackpot', generatorHref: '/lucky-number-generator/ng-mega-jackpot' },
];

export default function SchedulePage() {
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://allusalottery.com' },
      { '@type': 'ListItem', position: 2, name: 'Draw Schedule', item: 'https://allusalottery.com/schedule' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What time do Powerball and Mega Millions draw?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Powerball draws every Monday, Wednesday, and Saturday at 10:59 PM EST. Mega Millions draws every Tuesday and Friday at 11:00 PM EST.',
        },
      },
      {
        '@type': 'Question',
        name: 'When is the ticket cutoff time for Powerball and Mega Millions?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Sales cutoffs vary by state—usually between 59 minutes and 2 hours before the draw (for example, 7:00 PM PST in California or 9:59 PM–10:45 PM EST on the East Coast).',
        },
      },
      {
        '@type': 'Question',
        name: 'How quickly are winning numbers updated after each draw?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'All USA Lottery runs automated draw-window syncs immediately after official draws conclude across US, Canadian, European, Australian, NZ, and African time zones.',
        },
      },
    ],
  };

  return (
    <div className="flex flex-col xl:flex-row justify-between items-start gap-8 px-4 sm:px-6 xl:px-8 py-12 w-full max-w-[1760px] mx-auto">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <aside className="hidden xl:block w-72 shrink-0 sticky top-24">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
          <SidebarAd />
        </div>
      </aside>

      <main className="flex-1 w-full min-w-0 max-w-5xl mx-auto space-y-8">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black uppercase tracking-wider">
            <Calendar size={14} className="text-amber-600" />
            <span>Official 2026 Global Draw Timetable</span>
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#0f172a] tracking-tight">
            USA &amp; Global Lottery Draw Schedule &amp; Cutoff Times
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
            Verified drawing days, live result release times, and ticket sales cutoff windows across US states, Canada, UK, Europe, Australia, New Zealand, South Africa, and Nigeria.
          </p>
        </header>

        <BeforeContentAd />

        <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Clock size={20} className="text-[#f59e0b]" />
              <h2 className="text-xl font-black text-[#0f172a]">Major National, State &amp; International Draws</h2>
            </div>
            <Link href="/live-results" className="text-xs font-black text-amber-700 hover:text-amber-900 uppercase tracking-wider">
              Live Feed →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-[#0f172a] text-white text-xs uppercase tracking-wider">
                <tr>
                  <th className="p-4 font-black">Lottery Game</th>
                  <th className="p-4 font-black">Jurisdiction</th>
                  <th className="p-4 font-black">Draw Days</th>
                  <th className="p-4 font-black">Official Draw Time</th>
                  <th className="p-4 font-black">Typical Cutoff</th>
                  <th className="p-4 font-black text-right">Quick Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {WEEKLY_SCHEDULE.map((row) => (
                  <tr key={row.game} className="hover:bg-slate-50 transition-colors">
                    <td className="p-4 font-black text-[#0f172a]">
                      <Link href={row.href} prefetch={false} className="hover:text-amber-600 transition-colors">
                        {row.game}
                      </Link>
                    </td>
                    <td className="p-4 text-slate-600 font-medium text-xs sm:text-sm">{row.region}</td>
                    <td className="p-4 text-slate-800 font-bold whitespace-nowrap">{row.days}</td>
                    <td className="p-4 font-bold text-emerald-700 whitespace-nowrap">{row.drawTime}</td>
                    <td className="p-4 text-slate-500 text-xs sm:text-sm whitespace-nowrap">{row.cutoff}</td>
                    <td className="p-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link href={row.href} prefetch={false} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#0f172a] hover:text-white text-xs font-bold transition-colors">
                          Results
                        </Link>
                        {row.generatorHref && (
                          <Link href={row.generatorHref} prefetch={false} className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-500 text-amber-900 text-xs font-bold transition-colors">
                            Picker
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <AfterContentAd />

        <section className="grid sm:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <Ticket size={20} className="text-amber-500" />
            <h3 className="font-black text-[#0f172a]">Buy Before Local Cutoff</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Multi-state draws close ticket sales 59 minutes to 2 hours prior to draw time depending on state lottery terminal rules.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <Globe2 size={20} className="text-blue-600" />
            <h3 className="font-black text-[#0f172a]">UTC &amp; Regional Sync</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Every result card displays official commission draw dates cleanly without timezone off-by-one shifts across all 74 jurisdictions.
            </p>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-2">
            <Trophy size={20} className="text-emerald-600" />
            <h3 className="font-black text-[#0f172a]">Claim Deadlines</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Standard claim windows range from 90 days to 1 year (varies by US state, Canada, UK, Europe, Australia, NZ &amp; South Africa).
            </p>
          </div>
        </section>

        <MultiplexAd />
      </main>

      <aside className="hidden xl:block w-72 shrink-0 sticky top-24">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
          <SidebarAd />
        </div>
      </aside>
    </div>
  );
}
