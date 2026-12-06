import { getStateLotteryDetails, STATE_LOTTERY_DETAILS } from '@/lib/stateLotteryInfo';

export interface StateTaxProfile {
  stateSlug: string;
  name: string;
  code: string;
  taxPercent: number;
  isTaxFreeJurisdiction: boolean;
  isUsJurisdiction: boolean;
  taxNote: string;
}

const NON_US_ZERO_TAX_SLUGS = new Set([
  'on', 'qc', 'bc', 'wc', 'ac',
  'uk', 'uk-eng', 'uk-sct', 'uk-wls', 'uk-nir', 'ie',
  'au-nsw', 'au-vic', 'au-qld', 'au-wa', 'au-sa', 'au-tas',
  'nz', 'za', 'fr', 'eu', 'eu-de', 'de-by', 'it', 'es', 'es-cat',
]);

export function getStateTaxProfile(stateSlug?: string): StateTaxProfile {
  const clean = (stateSlug || 'ca').toLowerCase().trim();
  const details = getStateLotteryDetails(clean);
  const isTaxFree = NON_US_ZERO_TAX_SLUGS.has(clean);

  // Extract primary statutory percentage from text (e.g. "8.82% state tax" -> 8.82, "0%" -> 0)
  const pctMatch = details.stateTaxRate.match(/([\d.]+)\s*%/);
  const parsedPct = pctMatch ? parseFloat(pctMatch[1]) : 0;

  return {
    stateSlug: clean,
    name: details.name,
    code: details.code,
    taxPercent: Number.isNaN(parsedPct) ? 0 : parsedPct,
    isTaxFreeJurisdiction: isTaxFree,
    isUsJurisdiction: !isTaxFree && clean !== 'ng',
    taxNote: details.stateTaxRate,
  };
}

export function getAllUsTaxOptions(): StateTaxProfile[] {
  return Object.keys(STATE_LOTTERY_DETAILS)
    .filter((slug) => !NON_US_ZERO_TAX_SLUGS.has(slug) && slug !== 'ng')
    .map((slug) => getStateTaxProfile(slug))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export function parsePrizeDollars(rawPrize?: string, fallbackDollars = 450_000_000): number {
  if (!rawPrize) return fallbackDollars;
  const clean = rawPrize.split('US$')[0].trim();
  const m = clean.match(/([\d,.]+)\s*(Trillion|Billion|Million|Thousand|M|B)?/i);
  if (!m) return fallbackDollars;
  const num = parseFloat(m[1].replace(/,/g, ''));
  if (Number.isNaN(num) || num <= 0) return fallbackDollars;

  const unit = (m[2] || '').toUpperCase();
  if (unit === 'TRILLION') return Math.round(num * 1_000_000_000_000);
  if (unit === 'BILLION' || unit === 'B') return Math.round(num * 1_000_000_000);
  if (unit === 'MILLION' || unit === 'M') return Math.round(num * 1_000_000);
  if (unit === 'THOUSAND') return Math.round(num * 1_000);
  return Math.round(num >= 1000 ? num : num * 1_000_000);
}

export interface PayoutTaxBreakdown {
  annuityGross: number;
  lumpSumGross: number;
  federalWithholding24: number;
  federalTotal37: number;
  stateTaxAmount: number;
  totalEstimatedTaxes: number;
  netCashTakeHome: number;
  annualAnnuityGross: number;
  annualAnnuityNet: number;
}

export function calculatePayoutBreakdown(params: {
  annuityDollars: number;
  lumpSumPercent: number; // e.g. 46 for jackpot cash option, 100 for fixed non-annuity prize
  stateTaxPercent: number;
  isUsFederalApplicable: boolean;
  federalTopRatePercent?: number; // default 37%
}): PayoutTaxBreakdown {
  const { annuityDollars, lumpSumPercent, stateTaxPercent, isUsFederalApplicable, federalTopRatePercent = 37 } = params;
  const safeGross = Math.max(0, annuityDollars);
  const lumpRatio = Math.min(100, Math.max(10, lumpSumPercent)) / 100;
  const lumpSumGross = Math.round(safeGross * lumpRatio);

  const fedWithholding = isUsFederalApplicable ? Math.round(lumpSumGross * 0.24) : 0;
  const federalTotal = isUsFederalApplicable ? Math.round(lumpSumGross * (federalTopRatePercent / 100)) : 0;
  const stateTaxAmount = Math.round(lumpSumGross * (Math.max(0, stateTaxPercent) / 100));
  const totalEstimatedTaxes = federalTotal + stateTaxAmount;
  const netCashTakeHome = Math.max(0, lumpSumGross - totalEstimatedTaxes);

  const annualAnnuityGross = Math.round(safeGross / 30);
  const annualTaxRate = (isUsFederalApplicable ? federalTopRatePercent / 100 : 0) + Math.max(0, stateTaxPercent) / 100;
  const annualAnnuityNet = Math.max(0, Math.round(annualAnnuityGross * (1 - annualTaxRate)));

  return {
    annuityGross: safeGross,
    lumpSumGross,
    federalWithholding24: fedWithholding,
    federalTotal37: federalTotal,
    stateTaxAmount,
    totalEstimatedTaxes,
    netCashTakeHome,
    annualAnnuityGross,
    annualAnnuityNet,
  };
}

export function formatCurrencyCompact(amount: number, symbol = '$'): string {
  if (amount >= 1_000_000_000) {
    return `${symbol}${(amount / 1_000_000_000).toFixed(2)}B`;
  }
  if (amount >= 1_000_000) {
    return `${symbol}${(amount / 1_000_000).toFixed(2)}M`;
  }
  return `${symbol}${amount.toLocaleString('en-US')}`;
}
