import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import Link from 'next/link';
import MobileMenu from '@/components/MobileMenu';
import DeferredAdSense from '@/components/DeferredAdSense';
import NavigationProgress from '@/components/NavigationProgress';

const jakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL('https://allusalottery.com'),
  title: 'All USA Lottery - Live Real-Time Winning Numbers & Global Results',
  description: 'Fast, accurate, and live lottery results for USA, Canada, Australia, UK, Europe, New Zealand, and South Africa. Get the latest winning numbers for Powerball, Mega Millions, Lotto NZ, SA PowerBall, and state lotteries immediately after drawing.',
  keywords: [
    'USA Lottery', 'Mega Millions', 'Powerball', 'Winning Numbers', 'State Lottery Results', 
    'Lottery Jackpots', 'Lotto Numbers', 'Lucky Number Generator', 'Canada Lottery', 'Lotto Max',
    'Australia Powerball', 'UK Lotto', 'EuroMillions', 'NZ Lotto', 'South Africa PowerBall',
    'live lottery results', 'pick 3 pick 4 numbers', 'tonight\'s winning numbers', 'allusalottery'
  ],
  openGraph: {
    title: 'All USA Lottery - Real-Time Winning Numbers & Jackpots',
    description: 'The most professional platform for live lottery results in the US & Canada.',
    url: 'https://allusalottery.com',
    siteName: 'All USA Lottery',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'All USA Lottery Results & 2026 Charts',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'All USA Lottery - Live Results & Jackpots',
    description: 'Get the latest winning numbers for Mega Millions, Powerball, and all state lotteries instantly.',
    images: ['/opengraph-image'],
  },
  icons: {
    icon: [
      { url: '/favicon.ico?v=3' },
      { url: '/icon.png?v=3', sizes: '32x32', type: 'image/png' },
      { url: '/favicon.svg?v=3', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-touch-icon.png?v=3', sizes: '180x180', type: 'image/png' },
    ],
  },
  alternates: {
    types: {
      'application/rss+xml': [{ url: 'https://allusalottery.com/feed.xml', title: 'All USA Lottery Live Results RSS Feed' }],
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="dns-prefetch" href="https://pagead2.googlesyndication.com" />
        <link rel="dns-prefetch" href="https://googleads.g.doubleclick.net" />
        <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      </head>
      <body suppressHydrationWarning className={`${jakarta.className} bg-slate-50 text-slate-900 min-h-screen flex flex-col`}>
        <NavigationProgress />
        <DeferredAdSense />
        {/* Header */}
        <header className="glass sticky top-0 z-50 border-b border-slate-200/50">
          <div className="container mx-auto px-4 h-20 flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 bg-[#0f172a] rounded-xl flex items-center justify-center text-[#f59e0b] font-black text-xl shadow-lg group-hover:scale-105 transition-transform">
                L
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-[#0f172a] leading-none">LOTTO</span>
                <span className="text-[10px] font-bold tracking-[0.2em] text-[#f59e0b] leading-none">GLOBAL</span>
              </div>
            </Link>

            <nav className="hidden md:flex gap-8 text-sm font-bold text-slate-600 uppercase tracking-wide">
              <Link href="/live-results" className="hover:text-red-600 text-red-500 transition-colors relative group flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
                LIVE RESULTS
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-red-600 transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=US#states" className="hover:text-[#0f172a] transition-colors relative group">
                USA
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=Canada#states" className="hover:text-[#0f172a] transition-colors relative group">
                CANADA
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=Australia#states" className="hover:text-[#0f172a] transition-colors relative group">
                AUSTRALIA
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=Europe#states" className="hover:text-[#0f172a] transition-colors relative group">
                UK & EUROPE
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=New Zealand#states" className="hover:text-[#0f172a] transition-colors relative group">
                NEW ZEALAND
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/?country=Africa#states" className="hover:text-[#0f172a] transition-colors relative group">
                AFRICA
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/lucky-number-generator" className="hover:text-[#0f172a] transition-colors relative group">
                LUCKY NUMBER
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/search" className="hover:text-[#0f172a] transition-colors relative group">
                SEARCH
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
              <Link href="/about" className="hover:text-[#0f172a] transition-colors relative group">
                ABOUT
                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-[#f59e0b] transition-all group-hover:w-full"></span>
              </Link>
            </nav>

            <div className="flex items-center gap-4">
              <Link href="/#states" className="hidden md:block bg-[#0f172a] hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-900/20 active:scale-95 transition-all text-center">
                Check Results
              </Link>
              <MobileMenu />
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-grow">
          {children}
        </main>

        {/* Footer */}
        <footer className="bg-[#0f172a] py-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-12">
              <div className="col-span-2">
                <div className="text-2xl font-black text-white mb-6 tracking-tighter flex items-center gap-2">
                  <div className="w-8 h-8 bg-[#f59e0b] rounded-lg"></div>
                  ALL<span className="text-[#f59e0b]">USA</span>LOTTERY
                </div>
                <p className="text-slate-500 max-w-xs leading-relaxed font-medium">
                  The professional destination for accurate, instant, and reliable lottery results across USA, Canada, Australia, UK, Europe, New Zealand &amp; Africa.
                </p>
              </div>
              <div>
                <h4 className="text-white font-black text-sm uppercase tracking-[0.2em] mb-8">Navigation</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-bold">
                  <li><Link href="/?country=US#states" className="hover:text-white transition-colors">USA States</Link></li>
                  <li><Link href="/?country=Canada#states" className="hover:text-white transition-colors">Canada Provinces</Link></li>
                  <li><Link href="/?country=Australia#states" className="hover:text-white transition-colors">Australia States</Link></li>
                  <li><Link href="/?country=Europe#states" className="hover:text-white transition-colors">UK &amp; Europe Results</Link></li>
                  <li><Link href="/?country=New Zealand#states" className="hover:text-white transition-colors">New Zealand Results</Link></li>
                  <li><Link href="/?country=Africa#states" className="hover:text-white transition-colors">Africa (SA &amp; Nigeria)</Link></li>
                  <li><Link href="/live-results" className="hover:text-white transition-colors">Live Results Feed</Link></li>
                  <li><Link href="/yesterday-results" className="hover:text-white transition-colors">Yesterday&apos;s Results</Link></li>
                  <li><Link href="/calculator" className="hover:text-white transition-colors">Jackpot Tax Calculator</Link></li>
                  <li><Link href="/schedule" className="hover:text-white transition-colors">2026 Draw Schedule</Link></li>
                  <li><Link href="/search" className="hover:text-white transition-colors">Search Schemes &amp; Numbers</Link></li>
                  <li><Link href="/lucky-number-generator" className="hover:text-white transition-colors">Lucky Number Generator</Link></li>
                  <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                  <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="text-white font-black text-sm uppercase tracking-[0.2em] mb-8">Legal &amp; Guides</h4>
                <ul className="space-y-4 text-slate-400 text-sm font-bold">
                  <li><Link href="/guides/how-to-claim-lottery-anonymously" className="hover:text-white transition-colors">Anonymous Claim Guide</Link></li>
                  <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                  <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
                  <li><Link href="/#jackpots" className="hover:text-white transition-colors">Top Jackpots</Link></li>
                  <li><a href="/feed.xml" className="hover:text-white transition-colors">Live Results RSS Feed</a></li>
                </ul>
              </div>
            </div>

            {/* Sitewide Internal Links Hub (Boosts Crawl Frequency across Money Hubs, Charts & Lucky Generators) */}
            <div className="mt-14 pt-10 border-t border-white/10 space-y-6">
              <div>
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-3">
                  National Results &amp; 2026 Visual Charts
                </h4>
                <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-400">
                  <Link href="/results/ca/powerball" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Powerball Results</Link>
                  <span>&bull;</span>
                  <Link href="/results/ca/powerball/chart" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Powerball Chart 2026</Link>
                  <span>&bull;</span>
                  <Link href="/results/ca/mega-millions" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Mega Millions Results</Link>
                  <span>&bull;</span>
                  <Link href="/results/ca/mega-millions/chart" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Mega Millions Chart</Link>
                  <span>&bull;</span>
                  <Link href="/results/on/lotto-max" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Lotto Max Results</Link>
                  <span>&bull;</span>
                  <Link href="/results/on/canada-lotto-6-49" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Canada Lotto 6/49</Link>
                  <span>&bull;</span>
                  <Link href="/results/eu/euromillions" prefetch={false} className="hover:text-[#f59e0b] transition-colors">EuroMillions Chart</Link>
                  <span>&bull;</span>
                  <Link href="/results/uk/uk-lotto" prefetch={false} className="hover:text-[#f59e0b] transition-colors">UK National Lotto</Link>
                  <span>&bull;</span>
                  <Link href="/results/au-nsw/powerball-australia" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Australia Powerball</Link>
                  <span>&bull;</span>
                  <Link href="/results/nz/nz-powerball" prefetch={false} className="hover:text-[#f59e0b] transition-colors">NZ Powerball</Link>
                  <span>&bull;</span>
                  <Link href="/results/za/sa-powerball" prefetch={false} className="hover:text-[#f59e0b] transition-colors">SA PowerBall</Link>
                  <span>&bull;</span>
                  <Link href="/results/ng/ng-mega-jackpot" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Nigeria Mega Jackpot</Link>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-3">
                  Popular State &amp; Regional Game Archives
                </h4>
                <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-400">
                  <Link href="/results/ca/superlotto-plus" prefetch={false} className="hover:text-[#f59e0b] transition-colors">CA SuperLotto Plus</Link>
                  <span>&bull;</span>
                  <Link href="/results/fl/lotto" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Florida Lotto</Link>
                  <span>&bull;</span>
                  <Link href="/results/fl/fantasy-5-evening" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Florida Fantasy 5</Link>
                  <span>&bull;</span>
                  <Link href="/results/tx/lotto-texas" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Lotto Texas</Link>
                  <span>&bull;</span>
                  <Link href="/results/ny/lotto" prefetch={false} className="hover:text-[#f59e0b] transition-colors">New York Lotto</Link>
                  <span>&bull;</span>
                  <Link href="/results/ny/take-5-evening" prefetch={false} className="hover:text-[#f59e0b] transition-colors">NY Take 5</Link>
                  <span>&bull;</span>
                  <Link href="/results/az/the-pick" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Arizona The Pick</Link>
                  <span>&bull;</span>
                  <Link href="/results/az/pick-3" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Arizona Pick 3</Link>
                  <span>&bull;</span>
                  <Link href="/results/oh/classic-lotto" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Ohio Classic Lotto</Link>
                  <span>&bull;</span>
                  <Link href="/results/mi/lotto-47" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Michigan Lotto 47</Link>
                  <span>&bull;</span>
                  <Link href="/results/nj/pick-6" prefetch={false} className="hover:text-[#f59e0b] transition-colors">NJ Pick-6</Link>
                  <span>&bull;</span>
                  <Link href="/results/il/lotto" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Illinois Lotto</Link>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-black text-slate-300 uppercase tracking-widest mb-3">
                  Dedicated Lucky Number Generators
                </h4>
                <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-slate-400">
                  <Link href="/lucky-number-generator/powerball" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Powerball Picker</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/mega-millions" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Mega Millions Picker</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/quick-pick" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Quick Pick Generator</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/numerology" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Numerology Numbers</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/horoscope" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Horoscopic Zodiac</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/pick-3" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Pick 3 Generator</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/pick-4" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Pick 4 Generator</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/lotto-max" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Lotto Max Generator</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/euro-millions" prefetch={false} className="hover:text-[#f59e0b] transition-colors">EuroMillions Generator</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/ca-superlotto-plus" prefetch={false} className="hover:text-[#f59e0b] transition-colors">SuperLotto Plus Picker</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/lotto-texas" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Lotto Texas Picker</Link>
                  <span>&bull;</span>
                  <Link href="/lucky-number-generator/florida-fantasy-5" prefetch={false} className="hover:text-[#f59e0b] transition-colors">Florida Fantasy 5 Picker</Link>
                </div>
              </div>
            </div>

            <div className="mt-20 pt-10 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
              <p className="text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
                &copy; {new Date().getFullYear()} ALLUSALOTTERY.COM. ALL RIGHTS RESERVED.
              </p>
              <div className="flex gap-6">
                <Link href="/contact" className="text-slate-400 hover:text-[#f59e0b] text-[10px] font-black uppercase tracking-[0.2em] transition-colors">Contact Support</Link>
              </div>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
