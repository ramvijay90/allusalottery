import { resolveAliases } from '@/lib/slugAliases';

/**
 * Canonical primary state for shared multi-jurisdiction lotteries.
 * Unique state/country games (e.g. AZ Pick 3, CA SuperLotto Plus, FL Fantasy 5,
 * Lotto Texas, UK 49s, NZ Powerball) are not in this map and always index.
 */
const SHARED_MULTI_STATE_PRIMARY: Record<string, string> = {
  // USA multi-state
  'powerball': 'ca',
  'mega-millions': 'ca',
  'powerball-double-play': 'ny',
  'powerball-xs-os': 'az',
  'millionaire-for-life': 'ny',
  'lotto-america': 'mn',
  'cash-4-life': 'ny',
  'lucky-for-life': 'co',
  '2by2': 'ks',
  // Canada shared national
  'lotto-max': 'on',
  'canada-lotto-6-49': 'on',
  'daily-grand': 'on',
  // Europe shared national/continental
  'euromillions': 'eu',
  'euromillions-hotpicks': 'uk',
  'eurojackpot': 'eu',
  'eurodreams': 'eu',
  'uk-lotto': 'uk',
  'thunderball': 'uk',
  'lotto-hotpicks': 'uk',
  // Australia shared national The Lott draws
  'powerball-australia': 'au-nsw',
  'oz-lotto': 'au-nsw',
  'saturday-lotto': 'au-nsw',
  'weekday-windfall': 'au-nsw',
  'super-66': 'au-nsw',
  'millionaire-medley': 'au-nsw',
};

const SECONDARY_STATE_HUBS = new Set(['uk-eng', 'uk-sct', 'uk-wls', 'uk-nir', 'de-by']);

/** Returns true for primary State / Province / Country hubs submitted to sitemap. */
export function shouldIndexStateHub(stateSlug: string): boolean {
  const { resolvedState } = resolveAliases(stateSlug, '');
  return !SECONDARY_STATE_HUBS.has(resolvedState);
}

/**
 * Shared canonical indexing guard for BOTH game landing pages (/results/[state]/[game])
 * and subtabs (/chart, /history). Prevents ~280 duplicate secondary state copies
 * (e.g. tx/powerball, qc/lotto-max, bc/daily-grand) from bloating sitemap.xml
 * and diluting domain-wide crawl/indexing quality.
 */
export function shouldIndexGameHub(stateSlug: string, gameSlug: string): boolean {
  const { resolvedState, resolvedGame } = resolveAliases(stateSlug, gameSlug);

  // Secondary UK nation mirrors (uk-eng, uk-sct, uk-wls, uk-nir) duplicate uk/ national draws
  if (SECONDARY_STATE_HUBS.has(resolvedState)) {
    return false;
  }

  // Regional German & Spanish mirror feeds (keep only unique Catalonia la-grossa on es-cat)
  if (resolvedState === 'de-by') {
    return false;
  }
  if (resolvedState === 'es-cat' && resolvedGame !== 'la-grossa') {
    return false;
  }

  // Canadian Poker Lotto is shared nationwide across on, ac, wc (keep on/poker-lotto canonical; mi/poker-lotto is distinct US)
  if (resolvedGame === 'poker-lotto' && (resolvedState === 'ac' || resolvedState === 'wc')) {
    return false;
  }

  // Set For Life exists independently in both UK and Australia
  if (resolvedGame === 'set-for-life') {
    if (resolvedState.startsWith('au-')) return resolvedState === 'au-nsw';
    if (resolvedState.startsWith('uk')) return resolvedState === 'uk';
  }

  const primaryState = SHARED_MULTI_STATE_PRIMARY[resolvedGame];
  if (!primaryState) {
    return true;
  }
  return resolvedState === primaryState;
}

/** Subtab alias keeping existing /chart and /history imports backward-compatible. */
export function shouldIndexGameSubtabs(stateSlug: string, gameSlug: string): boolean {
  return shouldIndexGameHub(stateSlug, gameSlug);
}

export interface LiveGameTarget {
  stateSlug: string;
  gameSlug: string;
  label: string;
}

/** Maps /lucky-number-generator/[slug] pages directly back to verified live game hubs. */
export const GENERATOR_LIVE_TARGETS: Record<string, LiveGameTarget> = {
  'powerball': { stateSlug: 'ca', gameSlug: 'powerball', label: 'Powerball' },
  'mega-millions': { stateSlug: 'ca', gameSlug: 'mega-millions', label: 'Mega Millions' },
  'lotto-america': { stateSlug: 'mn', gameSlug: 'lotto-america', label: 'Lotto America' },
  '2by2': { stateSlug: 'ks', gameSlug: '2by2', label: '2by2' },
  'ca-superlotto-plus': { stateSlug: 'ca', gameSlug: 'superlotto-plus', label: 'California SuperLotto Plus' },
  'ca-fantasy-5': { stateSlug: 'ca', gameSlug: 'fantasy-5', label: 'California Fantasy 5' },
  'florida-lotto': { stateSlug: 'fl', gameSlug: 'lotto', label: 'Florida Lotto' },
  'florida-fantasy-5': { stateSlug: 'fl', gameSlug: 'fantasy-5-evening', label: 'Florida Fantasy 5' },
  'lotto-texas': { stateSlug: 'tx', gameSlug: 'lotto-texas', label: 'Lotto Texas' },
  'texas-two-step': { stateSlug: 'tx', gameSlug: 'texas-two-step', label: 'Texas Two Step' },
  'ny-lotto': { stateSlug: 'ny', gameSlug: 'lotto', label: 'New York Lotto' },
  'ny-take-5': { stateSlug: 'ny', gameSlug: 'take-5-evening', label: 'New York Take 5' },
  'az-the-pick': { stateSlug: 'az', gameSlug: 'the-pick', label: 'Arizona The Pick' },
  'az-fantasy-5': { stateSlug: 'az', gameSlug: 'fantasy-5', label: 'Arizona Fantasy 5' },
  'ohio-classic-lotto': { stateSlug: 'oh', gameSlug: 'classic-lotto', label: 'Ohio Classic Lotto' },
  'ohio-rolling-cash-5': { stateSlug: 'oh', gameSlug: 'rolling-cash-5', label: 'Ohio Rolling Cash 5' },
  'michigan-lotto-47': { stateSlug: 'mi', gameSlug: 'lotto-47', label: 'Michigan Lotto 47' },
  'michigan-fantasy-5': { stateSlug: 'mi', gameSlug: 'fantasy-5', label: 'Michigan Fantasy 5' },
  'nj-pick-6': { stateSlug: 'nj', gameSlug: 'pick-6', label: 'New Jersey Pick-6' },
  'jersey-cash-5': { stateSlug: 'nj', gameSlug: 'jersey-cash-5', label: 'Jersey Cash 5' },
  'illinois-lotto': { stateSlug: 'il', gameSlug: 'lotto', label: 'Illinois Lotto' },
  'ga-fantasy-5': { stateSlug: 'ga', gameSlug: 'georgia-five-evening', label: 'Georgia Five' },
  'va-cash-5': { stateSlug: 'va', gameSlug: 'cash-5', label: 'Virginia Cash 5' },
  'nc-cash-5': { stateSlug: 'nc', gameSlug: 'cash-5', label: 'NC Cash 5' },
  'ma-megabucks': { stateSlug: 'ma', gameSlug: 'megabucks', label: 'Mass Megabucks' },
  'co-lotto-plus': { stateSlug: 'co', gameSlug: 'colorado-lotto-', label: 'Colorado Lotto+' },
  'mn-gopher-5': { stateSlug: 'mn', gameSlug: 'gopher-5', label: 'Minnesota Gopher 5' },
  'lotto-max': { stateSlug: 'on', gameSlug: 'lotto-max', label: 'Canada Lotto Max' },
  'canada-649': { stateSlug: 'on', gameSlug: 'canada-lotto-6-49', label: 'Canada Lotto 6/49' },
  'ontario-49': { stateSlug: 'on', gameSlug: 'ontario-49', label: 'Ontario 49' },
  'bc-49': { stateSlug: 'bc', gameSlug: 'bc-49', label: 'BC/49' },
  'daily-grand': { stateSlug: 'on', gameSlug: 'daily-grand', label: 'Daily Grand' },
  'lottario': { stateSlug: 'on', gameSlug: 'lottario', label: 'OLG Lottario' },
  'atlantic-49': { stateSlug: 'ac', gameSlug: 'atlantic-49', label: 'Atlantic 49' },
  'euro-millions': { stateSlug: 'eu', gameSlug: 'euromillions', label: 'EuroMillions' },
  'euro-jackpot': { stateSlug: 'eu', gameSlug: 'eurojackpot', label: 'EuroJackpot' },
  'lotto-uk-eur': { stateSlug: 'uk', gameSlug: 'uk-lotto', label: 'UK Lotto' },
  'uk-49s': { stateSlug: 'uk', gameSlug: 'uk-49s-teatime', label: 'UK 49s' },
  'thunderball': { stateSlug: 'uk', gameSlug: 'thunderball', label: 'UK Thunderball' },
  'set-life': { stateSlug: 'uk', gameSlug: 'set-for-life', label: 'UK Set For Life' },
  'irish-lotto': { stateSlug: 'ie', gameSlug: 'irish-lotto', label: 'Irish Lotto' },
  'superenalotto': { stateSlug: 'it', gameSlug: 'superenalotto', label: 'SuperEnalotto' },
  'french-loto': { stateSlug: 'fr', gameSlug: 'french-loto', label: 'French Loto' },
  'la-primitiva': { stateSlug: 'es', gameSlug: 'la-primitiva', label: 'La Primitiva' },
  'oz-powerball': { stateSlug: 'au-nsw', gameSlug: 'powerball-australia', label: 'Australia Powerball' },
  'oz-lotto': { stateSlug: 'au-nsw', gameSlug: 'oz-lotto', label: 'Oz Lotto' },
  'tatts': { stateSlug: 'au-vic', gameSlug: 'saturday-lotto', label: 'Saturday TattsLotto' },
  'monday-wednesday-lotto': { stateSlug: 'au-nsw', gameSlug: 'weekday-windfall', label: 'Weekday Windfall' },
  'au-set-for-life': { stateSlug: 'au-nsw', gameSlug: 'set-for-life', label: 'Australia Set For Life' },
  'nz-lotto': { stateSlug: 'nz', gameSlug: 'nz-lotto', label: 'NZ Lotto' },
  'nz-powerball': { stateSlug: 'nz', gameSlug: 'nz-powerball', label: 'NZ Powerball' },
  'nz-strike': { stateSlug: 'nz', gameSlug: 'nz-strike', label: 'NZ Strike' },
  'nz-keno': { stateSlug: 'nz', gameSlug: 'nz-keno', label: 'NZ Keno' },
  'sa-lotto': { stateSlug: 'za', gameSlug: 'sa-lotto', label: 'SA Lotto' },
  'sa-powerball': { stateSlug: 'za', gameSlug: 'sa-powerball', label: 'SA PowerBall' },
  'sa-daily-lotto': { stateSlug: 'za', gameSlug: 'sa-daily-lotto', label: 'SA Daily Lotto' },
  'ng-mega-jackpot': { stateSlug: 'ng', gameSlug: 'ng-mega-jackpot', label: 'Nigeria Mega Jackpot' },
  'pick-3': { stateSlug: 'az', gameSlug: 'pick-3', label: 'Pick 3' },
  'pick-4': { stateSlug: 'fl', gameSlug: 'pick-4-evening', label: 'Pick 4' },
  'pick-5': { stateSlug: 'fl', gameSlug: 'pick-5-evening', label: 'Pick 5' },
  'pick-6': { stateSlug: 'nj', gameSlug: 'pick-6', label: 'NJ Pick-6' },
};

/**
 * Curated canonical national/regional targets for the Homepage & Footer Internal Link Hubs.
 */
export const FEATURED_GAME_LINKS = [
  { name: 'Powerball', href: '/results/ca/powerball', chartHref: '/results/ca/powerball/chart', flag: '🇺🇸', sub: 'USA Multi-State' },
  { name: 'Mega Millions', href: '/results/ca/mega-millions', chartHref: '/results/ca/mega-millions/chart', flag: '🇺🇸', sub: 'USA Multi-State' },
  { name: 'Lotto Max', href: '/results/on/lotto-max', chartHref: '/results/on/lotto-max/chart', flag: '🇨🇦', sub: 'National Canada' },
  { name: 'Australia Powerball', href: '/results/au-nsw/powerball-australia', chartHref: '/results/au-nsw/powerball-australia/chart', flag: '🇦🇺', sub: 'Australia' },
  { name: 'UK Lotto', href: '/results/uk/uk-lotto', chartHref: '/results/uk/uk-lotto/chart', flag: '🇬🇧', sub: 'United Kingdom' },
  { name: 'EuroMillions', href: '/results/eu/euromillions', chartHref: '/results/eu/euromillions/chart', flag: '🇪🇺', sub: 'Pan-Europe' },
  { name: 'NZ Powerball', href: '/results/nz/nz-powerball', chartHref: '/results/nz/nz-powerball/chart', flag: '🇳🇿', sub: 'New Zealand' },
  { name: 'SA PowerBall', href: '/results/za/sa-powerball', chartHref: '/results/za/sa-powerball/chart', flag: '🇿🇦', sub: 'South Africa' },
  { name: 'Nigeria Mega Jackpot', href: '/results/ng/ng-mega-jackpot', chartHref: '/results/ng/ng-mega-jackpot/chart', flag: '🇳🇬', sub: 'Nigeria' },
];
