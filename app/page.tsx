import Link from 'next/link';
import { ArrowRight, MapPin, Trophy, Zap } from 'lucide-react';
import connectToDatabase from '@/lib/db';
import State from '@/models/State';
import Game from '@/models/Game';
import { estimateCashOptionLabel } from '@/lib/gamePayoutsAndSchedule';
import SchemeSearchBar from '@/components/SchemeSearchBar';
import HomeStatesGrid from '@/components/HomeStatesGrid';
import HomeSeoContent from '@/components/HomeSeoContent';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import SidebarAd from '@/components/ads/SidebarAd';
import InFeedAd from '@/components/ads/InFeedAd';
import MultiplexAd from '@/components/ads/MultiplexAd';

const STATE_ABBREVIATIONS: { [key: string]: string } = {
  arizona: 'AZ',
  arkansas: 'AR',
  california: 'CA',
  colorado: 'CO',
  connecticut: 'CT',
  delaware: 'DE',
  dc: 'DC',
  florida: 'FL',
  georgia: 'GA',
  idaho: 'ID',
  illinois: 'IL',
  indiana: 'IN',
  iowa: 'IA',
  kansas: 'KS',
  kentucky: 'KY',
  louisiana: 'LA',
  maine: 'ME',
  maryland: 'MD',
  massachusetts: 'MA',
  michigan: 'MI',
  minnesota: 'MN',
  mississippi: 'MS',
  missouri: 'MO',
  montana: 'MT',
  nebraska: 'NE',
  newhampshire: 'NH',
  newjersey: 'NJ',
  newmexico: 'NM',
  newyork: 'NY',
  northcarolina: 'NC',
  northdakota: 'ND',
  ohio: 'OH',
  oklahoma: 'OK',
  oregon: 'OR',
  pennsylvania: 'PA',
  puertorico: 'PR',
  rhodeisland: 'RI',
  southcarolina: 'SC',
  southdakota: 'SD',
  tennessee: 'TN',
  texas: 'TX',
  virginislands: 'VI',
  vermont: 'VT',
  virginia: 'VA',
  washington: 'WA',
  westvirginia: 'WV',
  wisconsin: 'WI',
  wyoming: 'WY',
  atlantic: 'ATL',
  bc: 'BC',
  ontario: 'ON',
  quebec: 'QC',
  western: 'WES',
  'au-nsw': 'NSW',
  'au-vic': 'VIC',
  'au-qld': 'QLD',
  'au-wa': 'WA',
  'au-sa': 'SA',
  'au-tas': 'TAS',
  eu: 'EU',
  uk: 'UK',
  'uk-eng': 'ENG',
  'uk-sct': 'SCT',
  'uk-wls': 'WLS',
  'uk-nir': 'NIR',
  ie: 'IE',
  es: 'ES',
  'es-cat': 'CAT',
  it: 'IT',
  fr: 'FR',
  'eu-de': 'GER',
  'de-by': 'BAY',
  nz: 'NZ',
  za: 'ZA',
  ng: 'NG'
};

// Cache homepage for 1 minute (ISR) to keep live draws fresh and process usage low
export const revalidate = 60;

// Fetch states from DB for the homepage
async function getStates(country?: string) {
  try {
    await connectToDatabase();
    // Filter by country if provided
    const query: any = {};
    if (country) {
      const norm = country.toLowerCase().trim();
      if (norm === 'us' || norm === 'usa') {
        query.country = 'US';
      } else if (norm === 'canada') {
        query.country = 'Canada';
      } else if (norm === 'australia') {
        query.country = 'Australia';
      } else if (norm === 'europe' || norm === 'uk') {
        query.country = 'Europe';
      } else if (norm === 'newzealand' || norm === 'new zealand' || norm === 'nz') {
        query.country = 'New Zealand';
      } else if (norm === 'africa' || norm === 'southafrica' || norm === 'south africa' || norm === 'za' || norm === 'nigeria' || norm === 'ng') {
        query.country = 'Africa';
      } else {
        query.country = country;
      }
    } else {
      query.country = { $in: ['US', 'Canada', 'Australia', 'Europe', 'New Zealand', 'Africa'] };
    }
    
    // Sort by name with lean projection to keep SSR/RSC payload compact
    const states = await State.find(query).select('_id slug name country').sort({ name: 1 }).lean();
    return JSON.parse(JSON.stringify(states));
  } catch (error) {
    console.error("Database connection failed:", error);
    return [];
  }
}

async function getTopJackpots() {
  try {
    await connectToDatabase();
    // Pin Hero Jackpot cards to consistent canonical state hubs so Homepage authority stays stable across crawls
    const [powerball, mega, lottomax] = await Promise.all([
      Game.findOne({ stateSlug: 'ca', slug: 'powerball' }).lean(),
      Game.findOne({ stateSlug: 'ca', slug: 'mega-millions' }).lean(),
      Game.findOne({ stateSlug: 'on', slug: 'lotto-max' }).lean(),
    ]);

    const formatJackpot = (game: any, defaultPrice: string) => {
      const dbPrice = game?.jackpot || '';
      const clean = dbPrice.split('US$')[0].trim(); // Clean up Canada dual-str
      if (!clean) return { price: defaultPrice, highlight: 'Million' };

      if (clean.includes('Billion')) return { price: clean.replace(/Billion/i, '').trim(), highlight: 'Billion' };
      if (clean.includes('Million')) return { price: clean.replace(/Million/i, '').trim(), highlight: 'Million' };
      return { price: clean, highlight: '' };
    };

    const formatDate = (date: Date | undefined) => {
      if (!date) return 'Updated Live';
      const d = new Date(date);
      const months = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
      ];
      return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
    };

    return [
      {
        name: 'Powerball',
        slug: 'powerball',
        state: 'ca',
        ...formatJackpot(powerball, '$450'),
        cashLabel: estimateCashOptionLabel(powerball?.jackpot) || 'Official Multi-State Jackpot',
        lastDraw: formatDate(powerball?.lastDrawDate)
      },
      {
        name: 'Mega Millions',
        slug: 'mega-millions',
        state: 'ca',
        ...formatJackpot(mega, '$325'),
        cashLabel: estimateCashOptionLabel(mega?.jackpot) || 'Official Multi-State Jackpot',
        lastDraw: formatDate(mega?.lastDrawDate)
      },
      {
        name: 'Lotto Max',
        slug: 'lotto-max',
        state: 'on',
        ...formatJackpot(lottomax, '$70'),
        cashLabel: 'Tax-Free Canadian National Jackpot',
        lastDraw: formatDate(lottomax?.lastDrawDate)
      },
    ];
  } catch (error) {
    console.error("Failed to fetch jackpots", error);
    return [
      { name: 'Powerball', slug: 'powerball', state: 'ca', price: '$450', highlight: 'Million', cashLabel: 'Official Multi-State Jackpot', lastDraw: 'Updated Live' },
      { name: 'Mega Millions', slug: 'mega-millions', state: 'ca', price: '$325', highlight: 'Million', cashLabel: 'Official Multi-State Jackpot', lastDraw: 'Updated Live' },
      { name: 'Lotto Max', slug: 'lotto-max', state: 'on', price: '$70', highlight: 'Million', cashLabel: 'Tax-Free Canadian National Jackpot', lastDraw: 'Updated Live' },
    ];
  }
}

export const metadata = {
  title: 'USA & Global Lottery Results Today 2026 | Live & Charts',
  description: 'Official USA, Canada, UK, Europe, Australia, NZ & Africa lottery results today. Live Powerball, Mega Millions, Pick 3/4, Lotto Max & 2026 draw charts.',
  alternates: {
    canonical: 'https://allusalottery.com',
  },
  keywords: [
    'USA lottery results today',
    'lottery winning numbers 2026',
    'Powerball winning numbers',
    'Mega Millions past winning numbers',
    'numbers for the last 6 months',
    'state lottery results live',
    'Pick 3 Pick 4 Cash 5 winning numbers',
    'Lotto Max OLG WCLC BCLC Loto-Quebec ALC',
    'Lotto 649 past results',
    'The Lott Powerball Australia Oz Lotto',
    'TattsLotto Saturday Lotto Weekday Windfall',
    'EuroMillions UK National Lottery Thunderball',
    'EuroJackpot Irish Lotto SuperEnalotto FDJ Loto',
    'MyLotto NZ Powerball Strike Keno',
    'Ithuba SA PowerBall Daily Lotto results',
    'Nigeria Mega Jackpot lottery results today',
    'lottery chart 2026',
    'tonight\'s lottery numbers',
    'allusalottery'
  ],
  openGraph: {
    title: 'USA & Global Lottery Results Today 2026 | Live & Charts',
    description: 'Real-time winning numbers, 2026 charts, and jackpots for Powerball, Mega Millions, all US states, Canada, UK, Europe, Australia, NZ & Africa.',
    url: 'https://allusalottery.com',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: 'All USA Lottery Live Results & 2026 Charts' }],
    type: 'website',
    siteName: 'All USA Lottery',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'USA & Global Lottery Results Today 2026',
    description: 'Check official winning numbers, 2026 charts, and jackpots live.',
    images: ['/opengraph-image'],
  }
};

export default async function Home() {
  const states = await getStates();
  const jackpotGames = await getTopJackpots();

  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    'name': 'All USA Lottery',
    'url': 'https://allusalottery.com',
    'potentialAction': {
      '@type': 'SearchAction',
      'target': 'https://allusalottery.com/search?q={search_term_string}',
      'query-input': 'required name=search_term_string'
    }
  };

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'All USA Lottery',
    'url': 'https://allusalottery.com',
    'logo': 'https://allusalottery.com/apple-icon.png'
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    'mainEntity': [
      {
        '@type': 'Question',
        'name': 'How do I check live USA lottery results today?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'You can check live USA lottery results today directly on allusalottery.com. We publish instant verified winning numbers for Powerball, Mega Millions, and all 50 state lotteries immediately after each official drawing.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Where can I find official 2026 lottery charts and past history?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Complete 2026 lottery charts, 365-day past draw archives, monthly charts, weekly day-of-week breakdowns, and overdue pending numbers are available under each lottery game page.'
        }
      },
      {
        '@type': 'Question',
        'name': 'What days are Powerball and Mega Millions drawn?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Powerball drawings take place every Monday, Wednesday, and Saturday at 10:59 PM EST. Mega Millions drawings are held every Tuesday and Friday at 11:00 PM EST.'
        }
      },
      {
        '@type': 'Question',
        'name': 'Can I download and share lottery charts for free?',
        'acceptedAnswer': {
          '@type': 'Answer',
          'text': 'Yes, every lottery page on All USA Lottery includes a free 1200x630 high-definition visual chart card that you can download or share directly via WhatsApp, Telegram, Facebook, and X.'
        }
      }
    ]
  };

  const imageSchema = {
    '@context': 'https://schema.org',
    '@type': 'ImageObject',
    'contentUrl': 'https://allusalottery.com/opengraph-image',
    'url': 'https://allusalottery.com/opengraph-image',
    'name': 'USA & Global Lottery Results Today 2026',
    'caption': 'Live Winning Numbers, Jackpots & 2026 Statistical Charts'
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(imageSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      {/* Hero Section */}
      <section className="relative bg-[#0f172a] bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,0.22),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(217,119,6,0.12),transparent_55%)] py-20 md:py-28 pb-32">
        <div className="container mx-auto px-4 relative z-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 px-4 py-2 rounded-full mb-6">
            <Zap size={14} className="text-[#f59e0b]" />
            <span className="text-xs font-bold text-white uppercase tracking-widest">Live Results & Updates</span>
          </div>
          <h1 className="text-[30px] sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white mb-6 tracking-tight leading-[1.15]">
            USA Lottery Results Today & <br />
            <span className="text-[#f59e0b]">Live Winning Numbers</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-8 font-normal leading-relaxed min-h-[104px] sm:min-h-[64px]">
            Verified live lottery results, prize payouts, 2026 visual charts &amp; scheme search across USA, Canada, UK, Europe, Australia, New Zealand &amp; Africa.
          </p>

          {/* Unified Scheme Search & Double Play Variant Lookup */}
          <div className="mb-8">
            <SchemeSearchBar />
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link href="#states" className="bg-[#f59e0b] hover:bg-amber-500 text-[#0f172a] px-8 py-4 rounded-xl font-black transition-colors shadow-xl shadow-amber-900/40 active:scale-95 flex items-center gap-2">
              <MapPin size={20} /> BROWSE BY STATE
            </Link>
            <Link href="#jackpots" className="bg-white/10 hover:bg-white/15 border border-white/15 text-white px-8 py-4 rounded-xl font-bold transition-colors flex items-center gap-2">
              <Trophy size={20} className="text-[#f59e0b]" /> TOP JACKPOTS
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Jackpots */}
      <section id="jackpots" className="container mx-auto px-4 -mt-12 relative z-10 mb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {jackpotGames.map((game, i) => (
              <div key={game.name} className={`premium-card p-8 ${i === 0 ? 'bg-[#0f172a] border-white/10' : 'bg-white'}`}>
                <div className="flex justify-between items-start mb-6">
                  <span className={`font-black text-sm uppercase tracking-wider ${i === 0 ? 'text-slate-400' : 'text-slate-500'}`}>{game.name}</span>
                  <span className={`${i === 0 ? 'bg-amber-500/20 text-amber-500' : 'bg-amber-100 text-amber-700'} text-[10px] px-2.5 py-1 rounded-lg font-black uppercase tracking-widest`}>
                    Next Draw Today
                  </span>
                </div>
                <div className={`text-4xl font-black tracking-tighter mb-2 ${i === 0 ? 'text-white' : 'text-slate-900'}`}>
                  {game.price} {game.highlight && <span className="text-[#f59e0b]">{game.highlight}</span>}
                </div>
                <div className={`text-sm font-medium mb-8 ${i === 0 ? 'text-slate-400' : 'text-slate-500'}`}>{game.cashLabel}</div>

                <div className={`pt-6 border-t ${i === 0 ? 'border-white/5' : 'border-slate-100'} flex justify-between items-center`}>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Last Draw</span>
                    <span className={`text-sm font-bold ${i === 0 ? 'text-white' : 'text-slate-700'}`}>{game.lastDraw}</span>
                  </div>
                  <Link href={`/results/${game.state}/${game.slug}`} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${i === 0 ? 'bg-white/10 text-white hover:bg-white/20' : 'bg-slate-100 text-slate-900 hover:bg-[#0f172a] hover:text-white'}`}>
                    <ArrowRight size={20} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
      </section>

      {/* High-Impact Top Before Content Ad */}
      <div className="container mx-auto px-4 -mt-10 mb-12 max-w-5xl">
        <BeforeContentAd />
      </div>

      {/* Main 3-Column Layout with Wide Docked Sticky Sidebars */}
      <div className="flex flex-col xl:flex-row justify-between items-center xl:items-start gap-6 xl:gap-8 px-4 sm:px-6 xl:px-8 py-8 w-full max-w-[1760px] mx-auto">
        {/* Left Sticky Sidebar - Desktop Only */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
            <SidebarAd />
          </div>
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 text-slate-700 text-xs font-bold leading-relaxed shadow-xs">
            ⭐ Verified real-time lottery numbers updated instantly after every official draw.
          </div>
        </aside>

        {/* Center Main Content Column */}
        <div className="flex-1 w-full min-w-0 max-w-6xl mx-auto space-y-12">
          {/* States Grid (Client filterable with SSR full list -> Zero CLS & Static ISR) */}
          <HomeStatesGrid states={states} abbreviations={STATE_ABBREVIATIONS} />

          {/* In-Feed Responsive Ad Banner */}
          <InFeedAd />

          {/* High-Authority SEO Content, Weekly Schedule & Bottom Navigation Hub (Like Klsite) */}
          <HomeSeoContent />

          {/* Multiplex Bottom Grid Ad */}
          <MultiplexAd />
        </div>

        {/* Right Sticky Sidebar - Desktop Only */}
        <aside className="hidden xl:block w-72 shrink-0 sticky top-24 self-start space-y-6">
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-2">Sponsored</h3>
            <SidebarAd />
          </div>
          <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200 text-amber-950 text-xs font-black text-center shadow-xs">
            Check your tickets carefully against verified drawings. Play responsibly!
          </div>
        </aside>
      </div>
    </>
  );
}

