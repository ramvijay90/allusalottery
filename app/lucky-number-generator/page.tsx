import React from 'react';
import LuckyGeneratorWrapper from '@/components/LuckyGeneratorWrapper';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import InFeedAd from '@/components/ads/InFeedAd';
import MultiplexAd from '@/components/ads/MultiplexAd';
import SidebarAd from '@/components/ads/SidebarAd';
import Link from 'next/link';
import { CATEGORIES } from '@/lib/lotteryCategories';
import type { Metadata } from 'next';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Lucky Number Generator 2026 | Lottery Number Generator & Quick Pick',
  description: 'Free 2026 Lucky Number Generator for Powerball, Mega Millions, US states, Lotto Max, EuroMillions, UK 49s, Pick 3/4, Numerology & Zodiac.',
  keywords: [
    'lucky number generator',
    'lottery number generator',
    'lottery generator',
    'lotto number generator',
    'lottery number picker',
    'pick my lottery numbers',
    'lucky lottery numbers',
    'lucky number generator 2026',
    'truly random lucky number picker',
    'numerology lucky numbers',
    'horoscopic lucky numbers',
    'lottery number scrambler',
    'number combination generator',
    'powerball lucky numbers', 'mega millions lucky numbers', 'pick 3 generator', 'pick 4 generator',
    'lotto max generator', 'lotto 649 OLG WCLC lucky numbers', '6 lucky numbers from 1 to 49',
    '5 lucky numbers from 1 to 90', 'uk 49s lucky numbers', 'euromillions generator',
    'oz powerball tattslotto generator', 'sa powerball daily lotto nigeria lucky numbers',
  ],
  alternates: {
    canonical: 'https://allusalottery.com/lucky-number-generator',
  },
  openGraph: {
    title: 'Lucky Number Generator 2026 | Lottery Number Generator & Quick Pick',
    description: 'Free Lucky Number Generator, Combinator, Scrambler, Numerology & Horoscope picker for Powerball, Mega Millions, Lotto 6/49, EuroMillions & 45+ world lotteries.',
    url: 'https://allusalottery.com/lucky-number-generator',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'Lucky Number Generator 2026' }],
    type: 'website',
    siteName: 'All USA Lottery',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lucky Number Generator 2026 | Lottery Number Picker & Quick Pick',
    description: 'Free Lucky Number Generator for Powerball, Mega Millions, Lotto Max, EuroMillions, UK 49s & 45+ world lotteries.',
    images: ['/opengraph-image'],
  }
};

const webAppSchema = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Lucky Number Generator & Lottery Number Picker",
  "url": "https://allusalottery.com/lucky-number-generator",
  "description": "Free Lottery Number Generator & Quick Pick tool with Truly Lucky Touch, Numerology, Horoscopic, Scrambler, and Combinator modes for 45+ world lotteries.",
  "applicationCategory": "UtilitiesApplication",
  "operatingSystem": "All",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD"
  }
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://allusalottery.com"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Lucky Number Generator",
      "item": "https://allusalottery.com/lucky-number-generator"
    }
  ]
};

const imageSchema = {
  "@context": "https://schema.org",
  "@type": "ImageObject",
  "contentUrl": "https://allusalottery.com/opengraph-image",
  "url": "https://allusalottery.com/opengraph-image",
  "name": "Lucky Number Generator 2026",
  "caption": "Lucky Number Generator & Lottery Number Picker",
  "description": "Free Lucky Number Generator for Powerball, Mega Millions, US State Lotteries, Canada, UK, Europe, Australia, NZ & Africa."
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What lottery number generators are included?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "You can access 95+ dedicated lottery generators covering Powerball, Mega Millions, 24+ US state lotteries, Canada Lotto Max & 6/49, EuroMillions, UK Lotto, Australia Powerball, NZ Lotto, South Africa PowerBall, Numerology, Horoscope, Scrambler, and Combinator."
      }
    },
    {
      "@type": "Question",
      "name": "Can I combine hot numbers or birthday numerology with random picks?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Yes. Switch tabs between Quick Pick, Truly Lucky Touch, Numerology, Horoscopic Zodiac, Scrambler, and Combinator, or open any game's dedicated generator page for customized ball ranges."
      }
    }
  ]
};

export default function LuckyNumberGeneratorMainPage() {
  const regions = [
    { title: 'USA National & State Lotteries (Powerball, SuperLotto, Lotto Texas, NY & FL)', filter: 'USA' },
    { title: 'Canada Lotteries (Lotto Max, 6/49, Ontario 49 & Daily Grand)', filter: 'Canada' },
    { title: 'UK & Europe Lotteries (EuroMillions, UK Lotto, UK 49s & Irish Lotto)', filter: 'Europe' },
    { title: 'Australia Lotteries (Oz Powerball, Oz Lotto, Tatts & Set for Life)', filter: 'Australia' },
    { title: 'New Zealand & Africa (NZ Powerball, Strike, SA & Nigeria)', filter: 'NZ_ZA' },
    { title: 'Lucky Modes & Popular Number Formats (Numerology, Zodiac, 6/49, 5/90)', filter: 'Global' },
    { title: 'Digit Box, Straight & Kerala Tools', filter: 'Digit' },
  ];

  return (
    <div className="pb-20 bg-slate-50 min-h-screen">
      <script
        id="webapp-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }}
      />
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        id="image-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageSchema) }}
      />
      <script
        id="faq-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Hero Section */}
      <section className="relative bg-[#0f172a] bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(217,119,6,0.12),transparent_55%)] pt-12 pb-14 overflow-hidden border-b border-white/10 text-white text-center">
        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center">
          <div className="inline-block px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#f59e0b] font-bold text-xs uppercase tracking-wider mb-4">
            Official 2026 Statistical Prediction Algorithm
          </div>
          <h1 className="text-[26px] sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 tracking-tight leading-[1.15] max-w-4xl">
            Lucky Number Generator &amp; <span className="text-[#f59e0b]">Lottery Number Picker</span>
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed min-h-[72px] sm:min-h-[56px]">
            Pick your lucky lottery numbers with Quick Pick, Truly Lucky Touch, Numerology, Horoscopic Zodiac, Scrambler &amp; Combinator across USA, Canada, UK, Europe, Australia, NZ &amp; Africa.
          </p>
        </div>
      </section>

      {/* 3-Column Layout with Wide Docked Sticky Sidebars & Spacious Interactive Generator */}
      <div className="flex flex-col xl:flex-row justify-between items-center xl:items-start gap-6 xl:gap-8 px-4 sm:px-6 xl:px-8 py-8 w-full max-w-[1760px] mx-auto">
        {/* Left Sticky Sidebar - Docked to Outer Left */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
            <SidebarAd />
          </div>
        </aside>

        {/* Center Main Content - Ultra Spacious Container */}
        <main className="flex-1 w-full min-w-0 max-w-6xl mx-auto space-y-8">
          {/* Before Content Ad (Top Manual Unit for Maximum Viewability & Impressions) */}
          <BeforeContentAd />

          {/* Interactive Tool Component */}
          <LuckyGeneratorWrapper />

          {/* In-Feed Ad between Tool and Directory */}
          <InFeedAd />

          {/* Dedicated Category Hub Directory (1 Keyword = 1 Dedicated URL Route) */}
          <div className="space-y-10">
            <div className="text-center">
              <h2 className="text-2xl md:text-3xl font-black text-[#0f172a] tracking-tight mb-2">
                Explore Dedicated Lottery Number Generators
              </h2>
              <p className="text-slate-500 text-sm max-w-xl mx-auto">
                Choose your game below for dedicated drawing rules, ball ranges, statistical algorithms, and probability rules.
              </p>
            </div>

            {regions.map((reg, idx) => {
              const catList = CATEGORIES.filter(c => {
                if (reg.filter === 'Digit') return c.region === 'Kerala' || c.toolGroup === 'digit';
                if (reg.filter === 'Global') return c.region === 'Global' && c.toolGroup !== 'digit';
                if (reg.filter === 'NZ_ZA') return c.region === 'New Zealand' || c.region === 'Africa';
                return c.region === reg.filter && c.toolGroup !== 'digit';
              });
              if (catList.length === 0) return null;

              return (
                <div key={idx} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                  <h3 className="text-lg font-black text-[#0f172a] uppercase tracking-wide mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                    <span>🎯</span> {reg.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {catList.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/lucky-number-generator/${cat.id}`}
                        prefetch={false}
                        className="p-3.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-100 hover:border-amber-200 transition-all group flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xl">{cat.flag}</span>
                          <div>
                            <div className="text-sm font-bold text-slate-800 group-hover:text-amber-900 transition-colors">
                              {cat.name}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {cat.country}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs font-black text-slate-300 group-hover:text-amber-600 transition-colors">
                          &rarr;
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Multiplex Bottom Ad */}
          <div className="my-8">
            <MultiplexAd />
          </div>
        </main>

        {/* Right Sticky Sidebar */}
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
