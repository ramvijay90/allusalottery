'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calculator, DollarSign, Landmark, Info, ArrowRight } from 'lucide-react';
import {
  calculatePayoutBreakdown,
  formatCurrencyCompact,
  getAllUsTaxOptions,
  getStateTaxProfile,
  parsePrizeDollars,
} from '@/lib/taxCalculator';

interface JackpotTaxCalculatorProps {
  defaultPrize?: string;
  defaultStateSlug?: string;
  gameName?: string;
  country?: string;
  showStateSelector?: boolean;
}

function detectCurrencySymbol(rawPrize?: string, stateSlug?: string, country?: string): string {
  const prize = rawPrize || '';
  const slug = (stateSlug || '').toLowerCase();
  if (prize.includes('€') || ['eu', 'ie', 'fr', 'it', 'es', 'es-cat', 'eu-de', 'de-by'].includes(slug)) return '€';
  if (prize.includes('£') || slug.startsWith('uk')) return '£';
  if (prize.includes('AU$') || slug.startsWith('au-')) return 'AU$';
  if (prize.includes('NZ$') || slug === 'nz') return 'NZ$';
  if (prize.includes('C$') || ['on', 'qc', 'bc', 'wc', 'ac'].includes(slug) || country === 'Canada') return 'C$';
  if (prize.includes('₦') || slug === 'ng') return '₦';
  if (prize.startsWith('R') || slug === 'za') return 'R';
  return '$';
}

const PRESET_PRIZES = [
  { label: '$50M', value: 50_000_000 },
  { label: '$150M', value: 150_000_000 },
  { label: '$450M', value: 450_000_000 },
  { label: '$800M', value: 800_000_000 },
  { label: '$1.2B', value: 1_200_000_000 },
];

export default function JackpotTaxCalculator({
  defaultPrize,
  defaultStateSlug = 'ca',
  gameName = 'Powerball',
  country,
  showStateSelector = true,
}: JackpotTaxCalculatorProps) {
  const initialDollars = useMemo(() => parsePrizeDollars(defaultPrize, 450_000_000), [defaultPrize]);
  const usOptions = useMemo(() => getAllUsTaxOptions(), []);
  const defaultProfile = useMemo(() => getStateTaxProfile(defaultStateSlug), [defaultStateSlug]);

  const jurisdictionOptions = useMemo(() => {
    const hasDefault = usOptions.some((o) => o.stateSlug === defaultProfile.stateSlug);
    return hasDefault ? usOptions : [defaultProfile, ...usOptions];
  }, [usOptions, defaultProfile]);

  const [selectedStateSlug, setSelectedStateSlug] = useState(defaultProfile.stateSlug);
  const [prizeDollars, setPrizeDollars] = useState<number>(initialDollars);
  const [lumpSumPercent, setLumpSumPercent] = useState<number>(initialDollars >= 15_000_000 ? 46 : 100);
  const [payoutMode, setPayoutMode] = useState<'lump' | 'annuity'>('lump');
  const [federalRate, setFederalRate] = useState<number>(37);

  const activeProfile = useMemo(() => getStateTaxProfile(selectedStateSlug), [selectedStateSlug]);
  const currencySymbol = useMemo(() => {
    if (activeProfile.isUsJurisdiction) return '$';
    return detectCurrencySymbol(defaultPrize, activeProfile.stateSlug, country);
  }, [activeProfile, defaultPrize, country]);

  const breakdown = useMemo(
    () =>
      calculatePayoutBreakdown({
        annuityDollars: prizeDollars,
        lumpSumPercent,
        stateTaxPercent: activeProfile.taxPercent,
        isUsFederalApplicable: activeProfile.isUsJurisdiction,
        federalTopRatePercent: federalRate,
      }),
    [prizeDollars, lumpSumPercent, activeProfile, federalRate]
  );

  const sliderMillions = Math.min(2000, Math.max(1, Math.round(prizeDollars / 1_000_000)));
  const totalAnnuityNet30Y = breakdown.annualAnnuityNet * 30;
  const totalAnnuityTaxes30Y = Math.max(0, breakdown.annuityGross - totalAnnuityNet30Y);

  return (
    <section
      aria-label="Lottery Jackpot Cash & Tax Calculator"
      className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#0f172a] text-[#f59e0b] flex items-center justify-center shrink-0">
            <Calculator size={22} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
              {gameName} Tax &amp; Cash Payout Calculator
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Estimate Lump-Sum Cash vs 30-Year Annuity after IRS &amp; {activeProfile.name} taxes
            </p>
          </div>
        </div>
        {!showStateSelector ? null : (
          <Link
            href="/calculator"
            prefetch={false}
            className="inline-flex items-center gap-1.5 text-xs font-black text-[#f59e0b] hover:text-amber-600 transition-colors"
          >
            <span>Compare All States</span>
            <ArrowRight size={14} />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-7 space-y-5">
          {/* Prize Input & Presets */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="calc-prize-input" className="text-xs font-black uppercase tracking-wider text-slate-500">
                Advertised Jackpot / Prize ({currencySymbol})
              </label>
              <span className="text-sm font-black text-[#0f172a] tabular-nums">
                {formatCurrencyCompact(prizeDollars, currencySymbol)}
              </span>
            </div>

            <div className="relative">
              <DollarSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                id="calc-prize-input"
                type="number"
                min={1000}
                max={5_000_000_000}
                step={100_000}
                value={prizeDollars}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPrizeDollars(Number.isFinite(val) && val >= 0 ? Math.min(5_000_000_000, Math.round(val)) : 0);
                }}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-black text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b] focus:bg-white tabular-nums"
              />
            </div>

            <input
              type="range"
              aria-label="Slide jackpot amount in millions"
              min={1}
              max={1500}
              step={5}
              value={Math.min(1500, sliderMillions)}
              onChange={(e) => setPrizeDollars(Number(e.target.value) * 1_000_000)}
              className="w-full accent-[#f59e0b] cursor-pointer"
            />

            <div className="flex flex-wrap gap-1.5">
              {PRESET_PRIZES.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setPrizeDollars(p.value)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-black transition-colors cursor-pointer ${
                    prizeDollars === p.value
                      ? 'bg-[#0f172a] text-[#f59e0b]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {currencySymbol === '$' ? p.label : p.label.replace('$', currencySymbol)}
                </button>
              ))}
            </div>
          </div>

          {/* Jurisdiction & Payout Mode */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {showStateSelector && (
              <div>
                <label htmlFor="calc-state-select" className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                  Ticket State / Jurisdiction
                </label>
                <select
                  id="calc-state-select"
                  value={selectedStateSlug}
                  onChange={(e) => setSelectedStateSlug(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b] focus:bg-white"
                >
                  {jurisdictionOptions.map((opt) => (
                    <option key={opt.stateSlug} value={opt.stateSlug}>
                      {opt.name} ({opt.isTaxFreeJurisdiction ? 'Tax-Free 0%' : `${opt.taxPercent}% state tax`})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className={showStateSelector ? '' : 'sm:col-span-2'}>
              <span className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-1.5">
                Payout Option
              </span>
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => setPayoutMode('lump')}
                  className={`py-2 px-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    payoutMode === 'lump' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Lump Sum Cash
                </button>
                <button
                  type="button"
                  onClick={() => setPayoutMode('annuity')}
                  className={`py-2 px-2 rounded-lg text-xs font-black transition-all cursor-pointer ${
                    payoutMode === 'annuity' ? 'bg-[#0f172a] text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  30-Yr Annuity
                </button>
              </div>
            </div>
          </div>

          {/* Lump Sum Ratio & Federal Rate */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            {payoutMode === 'lump' && (
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-700 mb-1.5">
                  <span>Cash Value Ratio</span>
                  <span className="text-[#f59e0b] tabular-nums">{lumpSumPercent}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Lump sum cash percentage"
                  min={35}
                  max={100}
                  step={1}
                  value={lumpSumPercent}
                  onChange={(e) => setLumpSumPercent(Number(e.target.value))}
                  className="w-full accent-[#0f172a] cursor-pointer"
                />
                <p className="text-[11px] text-slate-500 mt-1">
                  Typical jackpot cash ~46%; non-annuity prizes 100%.
                </p>
              </div>
            )}

            {activeProfile.isUsJurisdiction && (
              <div className="bg-slate-50 rounded-2xl p-3.5 border border-slate-100">
                <span className="block text-xs font-black text-slate-700 mb-2">US Federal Tax Bracket</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFederalRate(37)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-black cursor-pointer ${
                      federalRate === 37
                        ? 'bg-[#0f172a] text-[#f59e0b]'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    37% Top Rate
                  </button>
                  <button
                    type="button"
                    onClick={() => setFederalRate(24)}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-black cursor-pointer ${
                      federalRate === 24
                        ? 'bg-[#0f172a] text-[#f59e0b]'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    24% Withheld Only
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-5 bg-[#0f172a] text-white rounded-3xl p-5 sm:p-6 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-400">
              <span className="inline-flex items-center gap-1.5 uppercase tracking-wider">
                <Landmark size={14} className="text-[#f59e0b]" />
                {activeProfile.name}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-black uppercase text-amber-300">
                {payoutMode === 'lump' ? 'After-Tax Cash' : 'Per-Year / 30-Yr Total'}
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-500/15 border border-emerald-400/30">
              <div className="text-[11px] font-black uppercase tracking-widest text-emerald-300 mb-1">
                {payoutMode === 'lump' ? 'Estimated Net Cash Take-Home' : 'Net Payout Over 30 Years'}
              </div>
              <div className="text-3xl sm:text-4xl font-black text-white tracking-tight tabular-nums">
                {formatCurrencyCompact(
                  payoutMode === 'lump' ? breakdown.netCashTakeHome : totalAnnuityNet30Y,
                  currencySymbol
                )}
              </div>
              {payoutMode === 'annuity' && (
                <p className="text-xs font-bold text-emerald-200 mt-1 tabular-nums">
                  Avg {formatCurrencyCompact(breakdown.annualAnnuityNet, currencySymbol)} / year net (~
                  {formatCurrencyCompact(breakdown.annualAnnuityGross, currencySymbol)} gross)
                </p>
              )}
            </div>

            <div className="space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between items-center py-1.5 border-b border-white/10">
                <span className="text-slate-300 font-medium">
                  {payoutMode === 'lump' ? `Pre-Tax Cash (${lumpSumPercent}%)` : 'Gross 30-Yr Jackpot'}
                </span>
                <span className="font-black text-white tabular-nums">
                  {formatCurrencyCompact(
                    payoutMode === 'lump' ? breakdown.lumpSumGross : breakdown.annuityGross,
                    currencySymbol
                  )}
                </span>
              </div>

              {activeProfile.isUsJurisdiction ? (
                <>
                  <div className="flex justify-between items-center py-1.5 border-b border-white/10">
                    <span className="text-slate-300 font-medium">
                      IRS Federal ({federalRate}%)
                    </span>
                    <span className="font-bold text-rose-300 tabular-nums">
                      -{formatCurrencyCompact(
                        payoutMode === 'lump'
                          ? breakdown.federalTotal37
                          : Math.round(breakdown.annuityGross * (federalRate / 100)),
                        currencySymbol
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-1.5 border-b border-white/10">
                    <span className="text-slate-300 font-medium">
                      {activeProfile.name} Tax ({activeProfile.taxPercent}%)
                    </span>
                    <span className="font-bold text-rose-300 tabular-nums">
                      -{formatCurrencyCompact(
                        payoutMode === 'lump'
                          ? breakdown.stateTaxAmount
                          : Math.round(breakdown.annuityGross * (activeProfile.taxPercent / 100)),
                        currencySymbol
                      )}
                    </span>
                  </div>
                  {payoutMode === 'lump' && federalRate === 37 && (
                    <div className="flex justify-between items-center py-1 text-[11px] text-slate-400">
                      <span>24% IRS Withheld At Claim</span>
                      <span className="tabular-nums">
                        {formatCurrencyCompact(breakdown.federalWithholding24, currencySymbol)}
                      </span>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex justify-between items-center py-1.5 border-b border-white/10">
                  <span className="text-slate-300 font-medium">Statutory Lottery Tax</span>
                  <span className="font-black text-emerald-300">Tax-Free (0%)</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-1 font-black">
                <span className="text-slate-200">Total Estimated Taxes</span>
                <span className="text-rose-300 tabular-nums">
                  {formatCurrencyCompact(
                    payoutMode === 'lump' ? breakdown.totalEstimatedTaxes : totalAnnuityTaxes30Y,
                    currencySymbol
                  )}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-slate-400 bg-white/5 rounded-2xl p-3 leading-relaxed">
            <Info size={14} className="shrink-0 text-[#f59e0b] mt-0.5" />
            <span>
              <strong>{activeProfile.code} Note:</strong> {activeProfile.taxNote}. Estimates exclude local city taxes
              (e.g. NYC/Yonkers) and CPA filing deductions.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
