import React from 'react';
import LuckyGeneratorWrapper from '@/components/LuckyGeneratorWrapper';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import InFeedAd from '@/components/ads/InFeedAd';
import MultiplexAd from '@/components/ads/MultiplexAd';
import SidebarAd from '@/components/ads/SidebarAd';
import ChartImagePreview from '@/components/ChartImagePreview';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CATEGORIES, getCategoryById } from '@/lib/lotteryCategories';
import { GENERATOR_LIVE_TARGETS } from '@/lib/seoIndexing';
import type { Metadata } from 'next';

export const revalidate = 60;

type Params = Promise<{ slug: string }>;

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({
    slug: cat.id,
  }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryById(slug);

  if (!category) {
    return { title: 'Page Not Found' };
  }

  const url = `https://allusalottery.com/lucky-number-generator/${category.id}`;

  const ogImg = `/lucky-number-generator/${category.id}/opengraph-image`;

  return {
    title: category.seoTitle,
    description: category.seoDescription,
    keywords: category.keywords,
    alternates: {
      canonical: url,
    },
    openGraph: {
      title: category.seoTitle,
      description: category.seoDescription,
      url,
      images: [{ url: ogImg, width: 1200, height: 630, alt: category.seoTitle }],
      type: 'website',
      siteName: 'All USA Lottery',
    },
    twitter: {
      card: 'summary_large_image',
      title: category.seoTitle,
      description: category.seoDescription,
      images: [ogImg],
    },
  };
}

export default async function DedicatedLuckyGeneratorPage({ params }: { params: Params }) {
  const { slug } = await params;
  const category = getCategoryById(slug);

  if (!category) {
    notFound();
  }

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
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": category.name,
        "item": `https://allusalottery.com/lucky-number-generator/${category.id}`
      }
    ]
  };

  const liveTarget = GENERATOR_LIVE_TARGETS[category.id];
  const matrixSummary = category.mainBalls && category.mainRange
    ? `${category.mainBalls} main numbers (${category.mainRange[0]}–${category.mainRange[1]})${
        category.specialBalls && category.specialRange
          ? ` plus ${category.specialBalls} ${category.specialName || 'Bonus'} (${category.specialRange[0]}–${category.specialRange[1]})`
          : ''
      }`
    : 'customizable ranges, wheeling combinations, and statistical filters';

  const enrichedFaqs = [
    ...(category.faqs || []),
    ...(category.faqs && category.faqs.length >= 3
      ? []
      : [
          {
            question: `Are the ${category.name} numbers generated truly random?`,
            answer: `Yes. Every Quick Pick line uses client-side unbiased random sampling calibrated to ${category.name} (${matrixSummary}), with optional Odd/Even balance, Numerology, Horoscopic Zodiac, and custom include/exclude filters.`,
          },
          {
            question: `Where can I check official ${category.name} winning numbers and 2026 charts?`,
            answer: liveTarget
              ? `You can inspect verified latest ${liveTarget.label} winning numbers, prize payouts, overdue due ratios, and full 2026 statistical charts on All USA Lottery right after each draw.`
              : `You can browse live winning numbers, hot/cold frequency charts, and ticket history across all 74 US states and international lotteries on All USA Lottery.`,
          },
        ]),
  ];

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": enrichedFaqs.map((f) => ({
      "@type": "Question",
      "name": f.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": f.answer
      }
    }))
  };

  const imageSchema = {
    "@context": "https://schema.org",
    "@type": "ImageObject",
    "contentUrl": `https://allusalottery.com/lucky-number-generator/${category.id}/opengraph-image`,
    "url": `https://allusalottery.com/lucky-number-generator/${category.id}/opengraph-image`,
    "name": category.seoTitle,
    "caption": category.h1Title,
    "description": category.seoDescription,
    "width": 1200,
    "height": 630
  };

  const softwareSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": `${category.name} Lucky Number Generator`,
    "operatingSystem": "All",
    "applicationCategory": "UtilitiesApplication",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  // Keep cross-links concise & fast (same-region tools + core generators)
  const relatedTools = [
    ...CATEGORIES.filter((c) => c.id !== category.id && c.region === category.region).slice(0, 14),
    ...CATEGORIES.filter((c) => c.id !== category.id && c.region !== category.region).slice(0, 10),
  ];

  return (
    <div className="pb-20 bg-slate-50 min-h-screen">
      {/* Schemas */}
      <script
        id="breadcrumb-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {enrichedFaqs.length > 0 && (
        <script
          id="faq-schema"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <script
        id="image-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageSchema) }}
      />
      <script
        id="software-schema"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareSchema) }}
      />

      {/* Hero Section */}
      <section className="relative bg-[#0f172a] bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(217,119,6,0.12),transparent_55%)] pt-12 pb-14 overflow-hidden border-b border-white/10 text-white text-center">
        <div className="container mx-auto px-4 relative z-10 flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-[#f59e0b] font-bold text-xs uppercase tracking-wider mb-4">
            <span>{category.flag}</span>
            <span>{category.country} • {category.region} Lottery Tool</span>
          </div>
          <h1 className="text-[26px] sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white mb-4 tracking-tight leading-[1.15] max-w-4xl">
            {category.h1Title}
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed min-h-[72px] sm:min-h-[56px]">
            {category.seoDescription}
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

          {/* Interactive Tool Component with Pre-selected Category */}
          <LuckyGeneratorWrapper initialCategoryId={category.id} />

          {/* In-Feed Ad between Tool and Content */}
          <InFeedAd />

          {/* Visible Google Images SEO Visual Card (Zero LCP impact below tool) */}
          <ChartImagePreview
            imageSrc={`/lucky-number-generator/${category.id}/opengraph-image`}
            altText={`${category.name} Lucky Number Generator 2026 Quick Pick Card`}
            title={`${category.name} Lucky Number Generator (${category.country})`}
            caption={`${category.name} Lucky Number Generator — Official 2026 Quick Pick & Wheel Card`}
            downloadFileName={`${category.id}-lucky-generator-2026.png`}
            priority={false}
          />

          {/* SEO Content & Frequently Asked Questions */}
          <div className="space-y-8">
            {/* Bidirectional Live Results & 2026 Chart Hub Banner */}
            {liveTarget && (
              <div className="bg-[#0f172a] text-white p-6 md:p-8 rounded-2xl shadow-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-white/10">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-[#f59e0b] mb-1">
                    Official Results &amp; 2026 Statistics
                  </div>
                  <h2 className="text-xl md:text-2xl font-black tracking-tight">
                    Check Latest {liveTarget.label} Winning Numbers &amp; Hot/Cold Chart
                  </h2>
                  <p className="text-slate-300 text-xs sm:text-sm mt-1">
                    Compare your generated tickets against the last 100 official {liveTarget.label} draws, overdue balls &amp; prize tiers.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5 shrink-0">
                  <Link
                    href={`/results/${liveTarget.stateSlug}/${liveTarget.gameSlug}`}
                    prefetch={false}
                    className="px-4 py-2.5 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors"
                  >
                    Live Results →
                  </Link>
                  <Link
                    href={`/results/${liveTarget.stateSlug}/${liveTarget.gameSlug}/chart`}
                    prefetch={false}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider border border-white/15 transition-colors"
                  >
                    2026 Chart
                  </Link>
                  <Link
                    href={`/results/${liveTarget.stateSlug}/${liveTarget.gameSlug}/history`}
                    prefetch={false}
                    className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider border border-white/15 transition-colors"
                  >
                    Draw History
                  </Link>
                </div>
              </div>
            )}

            {/* Game Rules & Overview */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
              <h2 className="text-2xl font-bold text-[#0f172a] mb-4 pb-3 border-b border-slate-100 flex items-center gap-2">
                <span>ℹ️</span> About {category.name} Generator, Odds Matrix &amp; Strategy
              </h2>
              <div className="text-gray-700 text-sm leading-relaxed space-y-3">
                <p>
                  The <strong>{category.name} Lucky Number Generator</strong> is configured to mirror the exact official lottery matrix played in <strong>{category.country}</strong> ({matrixSummary}). Whether you want instant Quick Picks, balanced Odd/Even combinations, birthday numerology, zodiac spreads, or multi-ticket wheels, every line respects valid {category.name} pool constraints without duplicate main balls.
                </p>
                {category.mainBalls && (
                  <p>
                    <strong>Official Drawing Format:</strong> Picks {category.mainBalls} unique main balls from {category.mainRange?.[0]} to {category.mainRange?.[1]}
                    {category.specialBalls ? ` plus ${category.specialBalls} ${category.specialName || 'Special Ball'} from ${category.specialRange?.[0]} to ${category.specialRange?.[1]}` : ''}. Export unlimited tickets as CSV or lock your favorite lucky numbers before rolling.
                  </p>
                )}
                <p>
                  <strong>Multi-Mode Support:</strong> Switch tabs above anytime between <strong>Quick Pick</strong>, <strong>Truly Lucky Touch</strong>, <strong>Numerology</strong>, <strong>Horoscopic Zodiac</strong>, <strong>Scrambler</strong>, and <strong>Combinator</strong>—each with dedicated SEO guides and unbiased randomization.
                </p>
              </div>
              {category.keywords && category.keywords.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-1.5">
                  {category.keywords.slice(0, 8).map((kw) => (
                    <span key={kw} className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[11px] font-semibold">
                      #{kw}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* FAQs */}
            {enrichedFaqs.length > 0 && (
              <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
                <h2 className="text-2xl font-bold text-[#0f172a] mb-6 pb-3 border-b border-slate-100 flex items-center gap-2">
                  <span>❓</span> Frequently Asked Questions ({category.name})
                </h2>
                <div className="space-y-6">
                  {enrichedFaqs.map((faq, index) => (
                    <div key={index} className="space-y-2">
                      <h3 className="font-bold text-slate-900 text-base flex items-start gap-2">
                        <span className="text-[#f59e0b] font-black">Q.</span> {faq.question}
                      </h3>
                      <p className="text-sm text-gray-600 pl-6 leading-relaxed">
                        {faq.answer}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Related Game Links */}
            <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-2 border-b border-slate-100">
                <h3 className="text-lg font-bold text-[#0f172a]">
                  More {category.region} &amp; Global Lottery Generators
                </h3>
                <Link href="/lucky-number-generator" prefetch={false} className="text-xs font-black text-amber-700 hover:text-amber-900 uppercase tracking-wider">
                  View All {CATEGORIES.length} Generators →
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                {relatedTools.map((other) => (
                  <Link
                    key={other.id}
                    href={`/lucky-number-generator/${other.id}`}
                    prefetch={false}
                    className="px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-[#0f172a] transition-all flex items-center gap-1.5"
                  >
                    <span>{other.flag}</span>
                    <span>{other.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Multiplex Bottom Ad */}
            <div className="my-8">
              <MultiplexAd />
            </div>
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
