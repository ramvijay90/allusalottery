import Link from 'next/link';
import type { Metadata } from 'next';
import { Calculator, ArrowRight, Landmark, ShieldCheck } from 'lucide-react';
import JackpotTaxCalculator from '@/components/JackpotTaxCalculator';
import BeforeContentAd from '@/components/ads/BeforeContentAd';
import MultiplexAd from '@/components/ads/MultiplexAd';
import { getAllUsTaxOptions } from '@/lib/taxCalculator';
import { getStateLotteryDetails } from '@/lib/stateLotteryInfo';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Lottery Tax Calculator 2026 | Lump Sum Cash vs Annuity Payout | AllUSALottery',
  description:
    'Calculate after-tax lottery payout for Powerball & Mega Millions across all US states. Compare lump-sum cash vs 30-year annuity with IRS 24%/37% & state tax.',
  keywords: [
    'lottery tax calculator',
    'powerball payout calculator',
    'mega millions tax calculator',
    'lottery lump sum vs annuity',
    'us state lottery tax rates',
  ],
  alternates: {
    canonical: '/calculator',
  },
  openGraph: {
    title: 'Lottery Jackpot Cash & Tax Calculator 2026 | AllUSALottery',
    description:
      'Estimate net take-home cash vs 30-year annuity payouts for Powerball, Mega Millions, and all US state lotteries.',
    type: 'website',
    url: '/calculator',
  },
};

export default function CalculatorPage() {
  const usTaxStates = getAllUsTaxOptions();

  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'AllUSALottery Jackpot Cash & Tax Calculator',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'All',
    url: 'https://allusalottery.com/calculator',
    description:
      'Free interactive US lottery tax calculator estimating federal 24% withholding, 37% top marginal rate, and state tax across 45+ jurisdictions.',
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://allusalottery.com' },
      { '@type': 'ListItem', position: 2, name: 'Lottery Tax Calculator', item: 'https://allusalottery.com/calculator' },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'How much federal tax is withheld from US lottery winnings?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Under IRS rules, lottery prizes over $5,000 require mandatory 24% initial federal tax withholding at payout. Most major jackpot winners owe the remaining 13% difference up to the 37% top federal income tax bracket when filing.',
        },
      },
      {
        '@type': 'Question',
        name: 'Which US states charge 0% state tax on Powerball or Mega Millions?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Several states impose zero state income tax on lottery prizes—including California (on CA lottery wins), Florida, Texas, Washington, Wyoming, South Dakota, New Hampshire, and Tennessee—though the 37% federal bracket still applies.',
        },
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      <section className="bg-[#0f172a] text-white py-12 px-4 border-b border-white/10">
        <div className="max-w-5xl mx-auto space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs font-bold text-slate-400 flex items-center gap-2">
            <Link href="/" className="hover:text-[#f59e0b]">Home</Link>
            <span>/</span>
            <span className="text-white">Jackpot Tax Calculator</span>
          </nav>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[#f59e0b] text-xs font-black uppercase tracking-widest">
            <Calculator size={14} />
            <span>Cash Value vs 30-Year Annuity</span>
          </div>

          <h1 className="text-[28px] sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-[1.12]">
            Lottery Jackpot Cash &amp; <span className="text-[#f59e0b]">Tax Calculator</span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
            Compare lump-sum cash value against annual annuity checks after 24% mandatory IRS withholding, 37% federal
            tax liability, and state-specific tax rates.
          </p>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-10">
        <BeforeContentAd />

        <JackpotTaxCalculator
          defaultPrize="$450 Million"
          defaultStateSlug="ca"
          gameName="US Jackpot"
          country="USA"
          showStateSelector={true}
        />

        {/* State-by-State Tax Rate Reference Table */}
        <section className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-[#f59e0b] flex items-center justify-center">
                <Landmark size={20} />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-[#0f172a]">
                  US State Lottery Tax Rates, Claim Deadlines &amp; Anonymity Rules
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Statutory withholding rates and prize claim deadlines across all US jurisdictions
                </p>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead className="bg-[#0f172a] text-white">
                <tr>
                  <th className="py-3 px-4 font-black uppercase tracking-wider">State</th>
                  <th className="py-3 px-4 font-black uppercase tracking-wider">State Lottery Tax</th>
                  <th className="py-3 px-4 font-black uppercase tracking-wider">Claim Deadline</th>
                  <th className="py-3 px-4 font-black uppercase tracking-wider hidden md:table-cell">Privacy Rule</th>
                  <th className="py-3 px-4 font-black uppercase tracking-wider text-right">Results</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usTaxStates.map((st, idx) => {
                  const full = getStateLotteryDetails(st.stateSlug);
                  return (
                    <tr key={st.stateSlug} className={idx % 2 === 1 ? 'bg-slate-50/70' : 'bg-white'}>
                      <td className="py-2.5 px-4 font-black text-[#0f172a]">
                        {st.name} <span className="text-slate-400 font-bold">({st.code})</span>
                      </td>
                      <td className={`py-2.5 px-4 font-bold ${st.taxPercent === 0 ? 'text-emerald-700' : 'text-slate-700'}`}>
                        {full.stateTaxRate}
                      </td>
                      <td className="py-2.5 px-4 text-slate-600">{full.claimPeriod}</td>
                      <td className="py-2.5 px-4 text-slate-500 hidden md:table-cell">{full.anonymity}</td>
                      <td className="py-2.5 px-4 text-right">
                        <Link
                          href={`/results/${st.stateSlug}`}
                          prefetch={false}
                          className="inline-flex items-center gap-1 text-xs font-black text-[#f59e0b] hover:text-amber-600"
                        >
                          <span>View</span>
                          <ArrowRight size={12} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-slate-500 bg-slate-50 rounded-2xl p-4 border border-slate-100">
            <ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" />
            <p>
              <strong>Important Notice:</strong> International lotteries tracked on AllUSALottery (including UK National
              Lottery, Canada Lotto Max / 6/49, EuroMillions, Australia Powerball, and New Zealand Powerball) generally pay
              lottery prizes tax-free at source. Consult a licensed tax advisor before claiming a major prize.
            </p>
          </div>
        </section>

        <MultiplexAd />
      </main>
    </div>
  );
}
