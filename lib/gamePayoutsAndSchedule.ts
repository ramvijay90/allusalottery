export interface PrizeTier {
  match: string;
  prize: string;
  odds: string;
  multiplierEligible?: boolean;
}

export interface RelatedSchemeVariant {
  label: string;
  slug: string;
  badge: string;
}

export interface GamePayoutAndScheduleInfo {
  gameLabel: string;
  drawDaysTime: string;
  cutoffNote: string;
  multiplierNote: string;
  supportsCashOption: boolean;
  overallOdds?: string;
  tiers: PrizeTier[];
  relatedVariants: RelatedSchemeVariant[];
  seoKeywordBoosters: string[];
}

/**
 * Computes a conservative pre-tax lump-sum cash estimate (~46% benchmark) solely as
 * informational context on multi-million annuity jackpots.
 */
export function estimateCashOptionLabel(jackpotStr?: string): string | null {
  if (!jackpotStr) return null;
  const clean = jackpotStr.trim();
  const m = clean.match(/(\$|A\$|CA\$|NZ\$|€|£|R)\s*([\d,.]+)\s*(Million|Billion|M|B)/i);
  if (!m) return null;
  const currency = m[1];
  const rawNum = parseFloat(m[2].replace(/,/g, ''));
  if (Number.isNaN(rawNum) || rawNum <= 0) return null;
  const unitRaw = m[3].toUpperCase();
  const isBillion = unitRaw === 'BILLION' || unitRaw === 'B';
  const millionsValue = isBillion ? rawNum * 1000 : rawNum;
  const estCashMillions = Math.round(millionsValue * 0.46 * 10) / 10;
  return `Est. Cash Value (~${currency}${estCashMillions}M pre-tax benchmark)`;
}

export function getGamePayoutAndSchedule(
  gameSlug: string,
  gameName: string,
  stateSlug?: string,
  country?: string
): GamePayoutAndScheduleInfo {
  const gSlug = gameSlug.toLowerCase();
  const cLower = (country || 'US').toLowerCase();
  const sSlug = (stateSlug || '').toLowerCase();

  if (gSlug === 'powerball-xs-os') {
    return {
      gameLabel: 'Powerball Xs & Os',
      drawDaysTime: 'Every Sunday Evening (approx. 10:59 PM ET)',
      cutoffNote: 'Select 8 NFL teams out of 32 ($5 per play). Results are random lottery drawings independent of live NFL game outcomes.',
      multiplierNote: 'Starts at $1,000,000 rolling jackpot with fixed secondary cash tiers for matching 3 to 7 NFL teams.',
      supportsCashOption: true,
      overallOdds: '1 in 7.82',
      tiers: [
        { match: 'Match 8 of 8 Teams', prize: 'Rolling Jackpot ($1M+)', odds: '1 in 10,518,300' },
        { match: 'Match 7 of 8 Teams', prize: '$20,000', odds: '1 in 54,783' },
        { match: 'Match 6 of 8 Teams', prize: '$500', odds: '1 in 1,197' },
        { match: 'Match 5 of 8 Teams', prize: '$50', odds: '1 in 78' },
        { match: 'Match 4 of 8 Teams', prize: '$15', odds: '1 in 12.6' },
        { match: 'Match 3 of 8 Teams', prize: '$5', odds: '1 in 4.3 (via multiplier/tier rules)' },
      ],
      relatedVariants: [{ label: 'Main Powerball Draw', slug: 'powerball', badge: 'Mon/Wed/Sat' }],
      seoKeywordBoosters: ['powerball xs and os winning teams', 'powerball xs and os jackpot', 'powerball xs & os results'],
    };
  }

  if (gSlug === 'powerball-double-play') {
    return {
      gameLabel: 'Powerball Double Play',
      drawDaysTime: 'Mon, Wed & Sat at 11:29 PM ET (immediately after main Powerball)',
      cutoffNote: 'Included automatically in participating states when Double Play add-on ($1) is selected.',
      multiplierNote: 'Fixed $10 Million top prize; Power Play multiplier does not apply to Double Play draws.',
      supportsCashOption: false,
      overallOdds: '1 in 24.87',
      tiers: [
        { match: '5 White Balls + Powerball', prize: '$10,000,000 Fixed Jackpot', odds: '1 in 292,201,338' },
        { match: '5 White Balls Only', prize: '$500,000', odds: '1 in 11,688,054' },
        { match: '4 White Balls + Powerball', prize: '$50,000', odds: '1 in 913,129' },
        { match: '4 White Balls Only', prize: '$500', odds: '1 in 36,525' },
        { match: '3 White Balls + Powerball', prize: '$500', odds: '1 in 14,494' },
        { match: '3 White Balls Only', prize: '$20', odds: '1 in 580' },
        { match: '2 White Balls + Powerball', prize: '$20', odds: '1 in 701' },
        { match: '1 White Ball + Powerball', prize: '$10', odds: '1 in 92' },
        { match: 'Powerball Only', prize: '$7', odds: '1 in 38' },
      ],
      relatedVariants: [{ label: 'Main Powerball Draw', slug: 'powerball', badge: 'Primary Jackpot' }],
      seoKeywordBoosters: ['powerball double play payouts', 'double play prize tiers', 'powerball double play odds', 'powerball winning numbers'],
    };
  }

  if (gSlug === 'powerball' && cLower === 'us') {
    return {
      gameLabel: 'Powerball',
      drawDaysTime: 'Monday, Wednesday & Saturday at 10:59 PM ET',
      cutoffNote: 'Ticket sales close 1–2 hours prior depending on state regulations (California excludes Power Play).',
      multiplierNote: 'Optional Power Play ($1 extra) boosts non-jackpot prizes 2X, 3X, 4X, 5X or 10X (when jackpot <= $150M). Optional Double Play available in select states.',
      supportsCashOption: true,
      overallOdds: '1 in 24.87',
      tiers: [
        { match: '5 White Balls + Powerball', prize: 'Grand Jackpot', odds: '1 in 292,201,338' },
        { match: '5 White Balls Only', prize: '$1,000,000 ($2M w/ Power Play)', odds: '1 in 11,688,054', multiplierEligible: true },
        { match: '4 White Balls + Powerball', prize: '$50,000', odds: '1 in 913,129', multiplierEligible: true },
        { match: '4 White Balls Only', prize: '$100', odds: '1 in 36,525', multiplierEligible: true },
        { match: '3 White Balls + Powerball', prize: '$100', odds: '1 in 14,494', multiplierEligible: true },
        { match: '3 White Balls Only', prize: '$7', odds: '1 in 580', multiplierEligible: true },
        { match: '2 White Balls + Powerball', prize: '$7', odds: '1 in 701', multiplierEligible: true },
        { match: '1 White Ball + Powerball', prize: '$4', odds: '1 in 92', multiplierEligible: true },
        { match: 'Powerball Only', prize: '$4', odds: '1 in 38', multiplierEligible: true },
      ],
      relatedVariants: [{ label: 'Powerball Double Play', slug: 'powerball-double-play', badge: '$10M Second Draw' }],
      seoKeywordBoosters: ['powerball payouts', 'powerball odds', 'power play multiplier', 'powerball cash option', 'did anyone win powerball'],
    };
  }

  if (gSlug === 'mega-millions' || gSlug === 'megamillions') {
    return {
      gameLabel: 'Mega Millions',
      drawDaysTime: 'Tuesday & Friday at 11:00 PM ET',
      cutoffNote: 'Sales close 15–60 minutes before draw depending on jurisdiction.',
      multiplierNote: 'Includes built-in Multiplier (2X, 3X, 4X, 5X, or 10X) automatically multiplying all non-jackpot prize tiers.',
      supportsCashOption: true,
      overallOdds: '1 in 23',
      tiers: [
        { match: '5 White Balls + Mega Ball', prize: 'Grand Jackpot', odds: '1 in 290,472,336' },
        { match: '5 White Balls Only', prize: '$1,000,000 Base (Up to $10M w/ 10X)', odds: '1 in 12,629,232', multiplierEligible: true },
        { match: '4 White Balls + Mega Ball', prize: '$10,000 Base (Up to $100K)', odds: '1 in 893,761', multiplierEligible: true },
        { match: '4 White Balls Only', prize: '$500 Base (Up to $5,000)', odds: '1 in 38,859', multiplierEligible: true },
        { match: '3 White Balls + Mega Ball', prize: '$200 Base (Up to $2,000)', odds: '1 in 13,965', multiplierEligible: true },
        { match: '3 White Balls Only', prize: '$10 Base (Up to $100)', odds: '1 in 607', multiplierEligible: true },
        { match: '2 White Balls + Mega Ball', prize: '$10 Base (Up to $100)', odds: '1 in 693', multiplierEligible: true },
        { match: '1 White Ball + Mega Ball', prize: '$7 Base (Up to $70)', odds: '1 in 89', multiplierEligible: true },
        { match: 'Mega Ball Only', prize: '$5 Base (Up to $50)', odds: '1 in 35', multiplierEligible: true },
      ],
      relatedVariants: [],
      seoKeywordBoosters: ['mega millions payouts', 'mega millions odds', 'mega millions cash option', 'did anyone win mega millions'],
    };
  }

  if (gSlug === 'cash-4-life' || gSlug === 'cash4life') {
    return {
      gameLabel: 'Cash4Life',
      drawDaysTime: 'Nightly (7 days a week) at 9:00 PM ET',
      cutoffNote: 'Top two tiers offer lifetime payments or lump-sum cash payouts.',
      multiplierNote: 'No multiplier add-on needed; fixed multi-tier lifetime & cash payouts.',
      supportsCashOption: false,
      overallOdds: '1 in 8',
      tiers: [
        { match: '5 Balls + Cash Ball', prize: '$1,000/Day for Life ($7M Cash)', odds: '1 in 21,846,048' },
        { match: '5 Balls Only', prize: '$1,000/Week for Life ($1M Cash)', odds: '1 in 7,282,016' },
        { match: '4 Balls + Cash Ball', prize: '$2,500', odds: '1 in 79,440' },
        { match: '4 Balls Only', prize: '$500', odds: '1 in 26,480' },
        { match: '3 Balls + Cash Ball', prize: '$100', odds: '1 in 1,471' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: ['cash4life payouts', 'cash4life odds', 'cash ball prize tiers'],
    };
  }

  if (gSlug === 'lotto-max' || gSlug === 'lottomax') {
    return {
      gameLabel: 'Lotto Max',
      drawDaysTime: 'Tuesday & Friday at 10:30 PM ET (OLG, WCLC, BCLC, Loto-Québec, ALC)',
      cutoffNote: 'All Canadian lottery winnings are 100% tax-free from CRA; Maxmillions unlock at CA$50M+.',
      multiplierNote: 'Maxmillions ($1M extra draws) plus regional Encore / Extra / Tag add-ons available per province.',
      supportsCashOption: false,
      overallOdds: '1 in 7',
      tiers: [
        { match: '7 of 7 Numbers', prize: 'Main Jackpot (CA$10M–CA$80M)', odds: '1 in 33,294,800' },
        { match: '6 of 7 + Bonus', prize: 'Pari-mutuel Share (~2.5% Pool)', odds: '1 in 4,756,400' },
        { match: '6 of 7 Numbers', prize: 'Pari-mutuel Share (~2.5% Pool)', odds: '1 in 113,248' },
        { match: '5 of 7 + Bonus', prize: 'Pari-mutuel Cash Prize', odds: '1 in 37,749' },
        { match: '3 of 7 Numbers', prize: 'CA$20 Fixed / Free Play', odds: '1 in 8.5' },
      ],
      relatedVariants: [{ label: 'Canada Lotto 6/49', slug: 'canada-lotto-6-49', badge: 'Gold Ball Draw' }],
      seoKeywordBoosters: ['lotto max payouts', 'lotto max odds', 'maxmillions results', 'check olg lotto max'],
    };
  }

  if (gSlug.includes('6-49') || gSlug.includes('649')) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Wednesday & Saturday at 10:30 PM ET (Canada National Draw)',
      cutoffNote: 'Includes Classic $5M Fixed Jackpot (6/49) plus guaranteed Gold Ball draw.',
      multiplierNote: 'Gold Ball progressive jackpot + Encore / Extra / Tag add-ons.',
      supportsCashOption: false,
      overallOdds: '1 in 6.6',
      tiers: [
        { match: '6 of 6 Main Balls', prize: 'CA$5,000,000 Classic Jackpot', odds: '1 in 13,983,816' },
        { match: 'Gold Ball Draw', prize: 'CA$1M White Ball / CA$10M–$68M Gold Ball', odds: 'Guaranteed Winner Every Draw' },
        { match: '5 of 6 + Bonus', prize: 'Pari-mutuel Cash Prize', odds: '1 in 2,330,636' },
        { match: '5 of 6 Main Balls', prize: 'Pari-mutuel Cash Prize', odds: '1 in 55,491' },
        { match: '3 of 6 Main Balls', prize: 'CA$10', odds: '1 in 56.7' },
      ],
      relatedVariants: [{ label: 'Canada Lotto Max', slug: 'lotto-max', badge: '7/50 Jackpot' }],
      seoKeywordBoosters: ['lotto 649 payouts', 'gold ball prize breakdown', 'lotto 649 odds'],
    };
  }

  if (gSlug.includes('euromillions') || gSlug.includes('euro-millions')) {
    return {
      gameLabel: 'EuroMillions',
      drawDaysTime: 'Tuesday & Friday at 8:45 PM CET / 7:45 PM GMT',
      cutoffNote: 'Played across 9 European countries; UK entries include Millionaire Maker code.',
      multiplierNote: '13 prize tiers starting from 2 Main Numbers; tax-free in UK/Ireland/most nations.',
      supportsCashOption: false,
      overallOdds: '1 in 13',
      tiers: [
        { match: '5 Main + 2 Lucky Stars', prize: '€17M–€250M Jackpot', odds: '1 in 139,838,160' },
        { match: '5 Main + 1 Lucky Star', prize: 'Pari-mutuel (~€200K+)', odds: '1 in 6,991,908' },
        { match: '5 Main Numbers', prize: 'Pari-mutuel (~€20K+)', odds: '1 in 3,107,515' },
        { match: '4 Main + 2 Lucky Stars', prize: 'Pari-mutuel (~€1,500+)', odds: '1 in 621,503' },
        { match: '2 Main Numbers', prize: '~€4 / £2.50–£3.30', odds: '1 in 22' },
      ],
      relatedVariants: [{ label: 'EuroJackpot', slug: 'eurojackpot', badge: 'Pan-Europe' }],
      seoKeywordBoosters: ['euromillions prize breakdown', 'euromillions odds', 'lucky stars payouts'],
    };
  }

  if (gSlug === 'powerball-australia' || (cLower === 'australia' && /powerball/i.test(gameName))) {
    return {
      gameLabel: 'Powerball Australia',
      drawDaysTime: 'Every Thursday at 8:30 PM AEST (The Lott / Lotterywest)',
      cutoffNote: 'Australian lottery prizes are tax-free with 9 official dividend divisions.',
      multiplierNote: '7 Main Numbers (1–35) + 1 Powerball (1–20); PowerHit entries guarantee the Powerball.',
      supportsCashOption: false,
      overallOdds: '1 in 44',
      tiers: [
        { match: 'Div 1: 7 Main + Powerball', prize: 'A$4M–A$200M Division 1 Pool', odds: '1 in 134,490,400' },
        { match: 'Div 2: 7 Main Numbers', prize: 'Pari-mutuel Pool', odds: '1 in 7,078,442' },
        { match: 'Div 3: 6 Main + Powerball', prize: 'Pari-mutuel Pool', odds: '1 in 686,176' },
        { match: 'Div 9: 2 Main + Powerball', prize: 'Minimum Dividend Payout', odds: '1 in 66' },
      ],
      relatedVariants: [{ label: 'Oz Lotto', slug: 'oz-lotto', badge: 'Tuesday Draw' }],
      seoKeywordBoosters: ['powerball australia dividends', 'the lott prize breakdown', 'powerball divisions australia'],
    };
  }

  if (gSlug === 'sa-powerball' || gSlug === 'sa-powerball-plus') {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Tuesday & Friday at 9:00 PM SAST (Ithuba National Lottery)',
      cutoffNote: 'All South African National Lottery winnings are exempt from personal income tax under SARS rules.',
      multiplierNote: 'Divisions 1–9 payout across 5 main balls (1–50) + PowerBall (1–20).',
      supportsCashOption: false,
      overallOdds: '1 in 18',
      tiers: [
        { match: 'Div 1: 5 Balls + PowerBall', prize: 'Rolling Jackpot', odds: '1 in 42,375,200' },
        { match: 'Div 2: 5 Main Balls', prize: 'Pari-mutuel Division 2', odds: '1 in 2,230,274' },
        { match: 'Div 3: 4 Balls + PowerBall', prize: 'Pari-mutuel Division 3', odds: '1 in 188,334' },
        { match: 'Div 9: PowerBall Only', prize: 'Fixed/Pari-mutuel Payout', odds: '1 in 35' },
      ],
      relatedVariants: [
        gSlug === 'sa-powerball'
          ? { label: 'SA PowerBall Plus', slug: 'sa-powerball-plus', badge: 'Second Draw' }
          : { label: 'SA PowerBall', slug: 'sa-powerball', badge: 'Main Draw' },
      ],
      seoKeywordBoosters: ['sa powerball dividends', 'ithuba powerball payouts', 'sa powerball plus results'],
    };
  }

  if (/pick-?3|cash-?3|daily-?3|dc-?3|play-?3/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Midday & Evening Draws Daily',
      cutoffNote: '3 digits (0–9) with Straight, Box (3-Way / 6-Way), Front/Back Pair & Fireball/Wild Ball options.',
      multiplierNote: 'Standard fixed $1 play top payout is $500 (Straight) or $80–$160 (Box).',
      supportsCashOption: false,
      overallOdds: '1 in 167 (6-Way Box) to 1 in 1,000 (Straight)',
      tiers: [
        { match: 'Exact Order (Straight)', prize: '$500 (on $1 play)', odds: '1 in 1,000' },
        { match: 'Any Order (6-Way Box)', prize: '$80 (on $1 play)', odds: '1 in 167' },
        { match: 'Any Order (3-Way Box)', prize: '$160 (on $1 play)', odds: '1 in 333' },
        { match: 'Front / Back Pair', prize: '$50 (on $1 play)', odds: '1 in 100' },
      ],
      relatedVariants: [{ label: `${gameName.replace(/3/g, '4')} (4-Digit)`, slug: gSlug.replace(/3/g, '4'), badge: 'Up to $5,000' }],
      seoKeywordBoosters: [`${gameName} straight box payout`, `${gameName} odds`, `${gameName} fireball payout`],
    };
  }

  if (/pick-?4|cash-?4|daily-?4|win-?4|dc-?4|play-?4/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Midday & Evening Draws Daily',
      cutoffNote: '4 digits (0–9) offering Straight ($5,000), 24-Way Box ($200) & 4/6/12-Way Box payouts.',
      multiplierNote: 'Select states include Fireball / Wild Ball add-on to double winning chances.',
      supportsCashOption: false,
      overallOdds: '1 in 417 (24-Way Box) to 1 in 10,000 (Straight)',
      tiers: [
        { match: 'Exact Order (Straight)', prize: '$5,000 (on $1 play)', odds: '1 in 10,000' },
        { match: 'Any Order (24-Way Box)', prize: '$200 (on $1 play)', odds: '1 in 417' },
        { match: 'Any Order (12-Way Box)', prize: '$400 (on $1 play)', odds: '1 in 833' },
        { match: 'Any Order (6-Way Box)', prize: '$800 (on $1 play)', odds: '1 in 1,667' },
        { match: 'Any Order (4-Way Box)', prize: '$1,200 (on $1 play)', odds: '1 in 2,500' },
      ],
      relatedVariants: [{ label: `${gameName.replace(/4/g, '3')} (3-Digit)`, slug: gSlug.replace(/4/g, '3'), badge: 'Daily 3' }],
      seoKeywordBoosters: [`${gameName} straight box payout`, `${gameName} prize odds`],
    };
  }

  if (sSlug === 'az' && gSlug === 'the-pick') {
    return {
      gameLabel: 'Arizona The Pick',
      drawDaysTime: 'Mon, Wed & Sat at 6:59 PM MST',
      cutoffNote: 'Arizona Lottery ticket sales close prior to the evening drawing (usually 6:59 PM MST).',
      multiplierNote: 'Include Optional EXTRA! ($1 or $2) for instant-win prizes up to $500.',
      supportsCashOption: false,
      overallOdds: '1 in 47',
      tiers: [
        { match: '6 of 6 Numbers', prize: 'Rolling Jackpot ($1M+)', odds: '1 in 7,059,052' },
        { match: '5 of 6 Numbers', prize: '$2,500', odds: '1 in 30,961' },
        { match: '4 of 6 Numbers', prize: '$50', odds: '1 in 670' },
        { match: '3 of 6 Numbers', prize: '$2', odds: '1 in 45' },
      ],
      relatedVariants: [{ label: 'Triple Twist', slug: 'triple-twist', badge: 'Daily AZ Draw' }],
      seoKeywordBoosters: ['arizona the pick winning numbers', 'az the pick jackpot', 'arizona lottery the pick'],
    };
  }

  if (gSlug === 'fantasy-5' || gSlug === 'triple-twist') {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Nightly Daily Drawing (Mon–Sun)',
      cutoffNote: 'Drawn daily 7 nights a week; check state cutoff times before purchasing.',
      multiplierNote: 'Daily cash jackpot matrix with rolling top prize until won.',
      supportsCashOption: false,
      tiers: [
        { match: 'Match All Numbers', prize: 'Rolling Top Prize', odds: 'See Official State Lottery' },
        { match: 'Match Second Tier', prize: 'Fixed Cash Prize', odds: 'See Official State Lottery' },
        { match: 'Match 2–3 Numbers', prize: 'Cash / Free Replay', odds: 'Published After Each Draw' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} winning numbers`, `${gameName} daily draw chart`],
    };
  }

  if (/cash-pop/.test(gSlug)) {
    const slotLabel = gSlug.includes('early-bird') ? 'Early Bird'
      : gSlug.includes('morning-buzz') ? 'Morning Buzz'
      : gSlug.includes('morning') ? 'Morning'
      : gSlug.includes('brunch') ? 'Brunch'
      : gSlug.includes('matinee') ? 'Matinee'
      : gSlug.includes('lunch') ? 'Lunch'
      : gSlug.includes('afternoon') ? 'Afternoon'
      : gSlug.includes('drive-time') ? 'Drive Time'
      : gSlug.includes('rush-hour') ? 'Rush Hour'
      : gSlug.includes('coffee-break') ? 'Coffee Break'
      : gSlug.includes('suppertime') ? 'Suppertime'
      : gSlug.includes('clock-out') ? 'Clock Out Cash'
      : gSlug.includes('primetime') || gSlug.includes('prime-time') ? 'Prime Time'
      : gSlug.includes('evening') ? 'Evening'
      : gSlug.includes('late-night') ? 'Late Night'
      : gSlug.includes('night-owl') ? 'Night Owl'
      : gSlug.includes('midnight') ? 'Midnight'
      : 'Scheduled Slot';

    return {
      gameLabel: gameName,
      drawDaysTime: `Daily (${slotLabel} Draw Window)`,
      cutoffNote: 'Select 1 to 15 winning numbers (1–15). Each number carries its own randomized prize amount ($5 to $250 per $1 wager).',
      multiplierNote: 'Wagers range from $1 to $10 per Cash Pop number, scaling top single-draw payouts up to $2,500.',
      supportsCashOption: false,
      overallOdds: '1 in 15',
      tiers: [
        { match: 'Match Winning Cash Pop (1 of 15) — $10 Play', prize: '$50 to $2,500', odds: '1 in 15' },
        { match: 'Match Winning Cash Pop (1 of 15) — $5 Play', prize: '$25 to $1,250', odds: '1 in 15' },
        { match: 'Match Winning Cash Pop (1 of 15) — $2 Play', prize: '$10 to $500', odds: '1 in 15' },
        { match: 'Match Winning Cash Pop (1 of 15) — $1 Play', prize: '$5 to $250', odds: '1 in 15' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} prize multiplier`, `${gameName} 1 to 15 chart`, `${stateSlug || ''} cash pop odds`],
    };
  }

  if (/pick-?2|play-?2|pega-?2|dc-?2/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Midday & Evening Draws Daily',
      cutoffNote: 'Select two digits from 0 to 9. Play Exact Order (Straight), Any Order (Box), or Front/Back Single Digit.',
      multiplierNote: 'Standard $1 Straight win pays $50 (1 in 100 odds); Box pays $25.',
      supportsCashOption: false,
      overallOdds: '1 in 50 (Box) to 1 in 100 (Straight)',
      tiers: [
        { match: '2 Digits Exact Order (Straight)', prize: '$50 (on $1 play)', odds: '1 in 100' },
        { match: '2 Digits Any Order (2-Way Box)', prize: '$25 (on $1 play)', odds: '1 in 50' },
        { match: 'Front or Back Digit Match', prize: '$5 (on $1 play)', odds: '1 in 10' },
      ],
      relatedVariants: [{ label: `${gameName.replace(/2/g, '3')}`, slug: gSlug.replace(/2/g, '3'), badge: '3-Digit Game' }],
      seoKeywordBoosters: [`${gameName} straight box payout`, `${gameName} winning numbers`],
    };
  }

  if (/pick-?5|daily-?5|play-?5|dc-?5|pega-?5|georgia-five/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Midday & Evening Draws Daily',
      cutoffNote: 'Choose 5 digits (0–9). Top prize pays $50,000 for matching all 5 digits in exact order on a $1 Straight ticket.',
      multiplierNote: 'Includes 5-Way to 120-Way Box combinations ranging from $417 to $10,000 per $1 wager.',
      supportsCashOption: false,
      overallOdds: '1 in 833 (Box) to 1 in 100,000 (Straight)',
      tiers: [
        { match: '5 Digits Exact Order (Straight)', prize: '$50,000 (on $1 play)', odds: '1 in 100,000' },
        { match: '5 Digits Any Order (5-Way Box)', prize: '$10,000 (on $1 play)', odds: '1 in 20,000' },
        { match: '5 Digits Any Order (120-Way Box)', prize: '$417 (on $1 play)', odds: '1 in 833' },
      ],
      relatedVariants: [{ label: `${gameName.replace(/5|five/gi, '4')}`, slug: gSlug.replace(/5|five/gi, '4'), badge: '4-Digit Game' }],
      seoKeywordBoosters: [`${gameName} payouts`, `${gameName} 5 digit odds`],
    };
  }

  if (/all-or-nothing/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Daily Drawing Schedule (Morning / Day / Evening / Night)',
      cutoffNote: 'Pick 12 numbers from 1 to 24. Win the $250,000 top prize by matching ALL 12 or matching ZERO numbers.',
      multiplierNote: 'Symmetric matrix gives identical odds whether matching high or matching zero numbers.',
      supportsCashOption: false,
      overallOdds: '1 in 4.5',
      tiers: [
        { match: 'Match 12 of 12 OR 0 of 12', prize: '$250,000 Top Prize', odds: '1 in 2,704,156' },
        { match: 'Match 11 of 12 OR 1 of 12', prize: '$500', odds: '1 in 18,779' },
        { match: 'Match 10 of 12 OR 2 of 12', prize: '$50', odds: '1 in 620' },
        { match: 'Match 9 of 12 OR 3 of 12', prize: '$10', odds: '1 in 56' },
        { match: 'Match 8 of 12 OR 4 of 12', prize: '$2 (Break Even)', odds: '1 in 10' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} 0 match payout`, `${gameName} winning numbers`],
    };
  }

  const STATE_JACKPOT_PROFILES: Record<string, Partial<GamePayoutAndScheduleInfo> & { tiers: PrizeTier[] }> = {
    'lotto-texas': {
      drawDaysTime: 'Mon, Wed & Sat at 10:12 PM CT (Texas Lottery)',
      cutoffNote: 'Select 6 numbers from 1–54 ($1 per play). Optional Extra! ($1) multiplies non-jackpot prizes.',
      multiplierNote: 'Rolling Jackpot starts at $5 Million; choice of Cash Value Option or 30 annual payments.',
      supportsCashOption: true,
      overallOdds: '1 in 71',
      tiers: [
        { match: '6 of 6 Numbers', prize: 'Rolling Jackpot ($5M+)', odds: '1 in 25,827,165' },
        { match: '5 of 6 Numbers', prize: '$2,000 ($12,000 w/ Extra!)', odds: '1 in 89,678', multiplierEligible: true },
        { match: '4 of 6 Numbers', prize: '$50 ($150 w/ Extra!)', odds: '1 in 1,526', multiplierEligible: true },
        { match: '3 of 6 Numbers', prize: '$3 ($13 w/ Extra!)', odds: '1 in 75', multiplierEligible: true },
      ],
    },
    'superlotto-plus': {
      drawDaysTime: 'Wed & Sat at 7:57 PM PT (California Lottery)',
      cutoffNote: 'Pick 5 numbers (1–47) + 1 Mega number (1–27). California lottery wins carry 0% CA state income tax.',
      multiplierNote: 'Rolling Jackpot starting at $7 Million; pari-mutuel lower tiers funded by California ticket sales.',
      supportsCashOption: true,
      overallOdds: '1 in 23',
      tiers: [
        { match: '5 Main + Mega Ball', prize: 'Rolling Jackpot ($7M+)', odds: '1 in 41,416,353' },
        { match: '5 Main Only', prize: 'Pari-mutuel (~$30K+)', odds: '1 in 1,592,937' },
        { match: '4 Main + Mega Ball', prize: 'Pari-mutuel (~$1,500+)', odds: '1 in 197,221' },
        { match: 'Mega Ball Only', prize: '$1 Fixed', odds: '1 in 49' },
      ],
    },
    'texas-two-step': {
      drawDaysTime: 'Mon & Thu at 10:12 PM CT (Texas Lottery)',
      cutoffNote: 'Pick 4 numbers (1–35) + 1 Bonus Ball (1–35). Rolling jackpot starts at $200,000.',
      multiplierNote: 'All Texas Lottery prizes are exempt from state income tax (0% TX tax).',
      supportsCashOption: false,
      overallOdds: '1 in 32.4',
      tiers: [
        { match: '4 Main + Bonus Ball', prize: 'Rolling Jackpot ($200K+)', odds: '1 in 1,832,600' },
        { match: '4 Main Only', prize: '~$1,500 Pari-mutuel', odds: '1 in 53,900' },
        { match: 'Bonus Ball Only', prize: '$5 Fixed', odds: '1 in 63' },
      ],
    },
    'pick-6': {
      drawDaysTime: 'Mon & Thu at 10:57 PM ET (NJ Lottery)',
      cutoffNote: 'Select 6 numbers from 1–46. Base wager includes Double Play automatic second drawing.',
      multiplierNote: 'Progressive New Jersey jackpot starting at $2 Million; Cash Value or Annuity option.',
      supportsCashOption: true,
      overallOdds: '1 in 39',
      tiers: [
        { match: '6 of 6 Main Numbers', prize: 'Rolling Jackpot ($2M+)', odds: '1 in 9,366,819' },
        { match: '5 of 6 Main Numbers', prize: '~$2,500 Pari-mutuel', odds: '1 in 39,028' },
        { match: '4 of 6 Main Numbers', prize: '~$45 Pari-mutuel', odds: '1 in 801' },
        { match: '3 of 6 Main Numbers', prize: '$2 Fixed', odds: '1 in 42' },
      ],
    },
    'lotto-47': {
      drawDaysTime: 'Wed & Sat at 7:29 PM ET (Michigan Lottery)',
      cutoffNote: 'Pick 6 numbers from 1–47 ($1 per play). Optional Double Play & EZmatch add-ons available.',
      multiplierNote: 'Rolling Michigan jackpot starting at $1 Million.',
      supportsCashOption: true,
      overallOdds: '1 in 47',
      tiers: [
        { match: '6 of 6 Numbers', prize: 'Rolling Jackpot ($1M+)', odds: '1 in 10,737,573' },
        { match: '5 of 6 Numbers', prize: '$2,500', odds: '1 in 43,649' },
        { match: '4 of 6 Numbers', prize: '$100', odds: '1 in 873' },
        { match: '3 of 6 Numbers', prize: '$5', odds: '1 in 49' },
      ],
    },
    'classic-lotto': {
      drawDaysTime: 'Mon, Wed & Sat at 7:05 PM ET (Ohio Lottery)',
      cutoffNote: 'Select 6 numbers from 1–49 ($1 per play). Kicker ($1) option available.',
      multiplierNote: 'Rolling Ohio jackpot starting at $1 Million with annuity or cash value payout.',
      supportsCashOption: true,
      overallOdds: '1 in 52',
      tiers: [
        { match: '6 of 6 Numbers', prize: 'Rolling Jackpot ($1M+)', odds: '1 in 13,983,816' },
        { match: '5 of 6 Numbers', prize: '$1,500', odds: '1 in 54,201' },
        { match: '4 of 6 Numbers', prize: '$70', odds: '1 in 1,032' },
        { match: '3 of 6 Numbers', prize: '$2', odds: '1 in 57' },
      ],
    },
    'treasure-hunt': {
      drawDaysTime: 'Daily at 1:35 PM ET (Pennsylvania Lottery)',
      cutoffNote: 'Select 5 numbers from 1–30 ($1 per play). Rolling daily midday jackpot starting at $10,000.',
      multiplierNote: 'Pari-mutuel cash pool split among winners in each prize division.',
      supportsCashOption: false,
      overallOdds: '1 in 9.6',
      tiers: [
        { match: '5 of 5 Numbers', prize: 'Rolling Jackpot ($10K+)', odds: '1 in 142,506' },
        { match: '4 of 5 Numbers', prize: '~$100 Pari-mutuel', odds: '1 in 1,140' },
        { match: '3 of 5 Numbers', prize: '~$10 Pari-mutuel', odds: '1 in 48' },
        { match: '2 of 5 Numbers', prize: '$1 Free Ticket', odds: '1 in 11.8' },
      ],
    },
    'badger-5': {
      drawDaysTime: 'Daily at 9:00 PM CT (Wisconsin Lottery)',
      cutoffNote: 'Pick 5 numbers from 1–31 ($1 per play). Jackpot starts at $10,000 and grows daily until won.',
      multiplierNote: 'Wisconsin-exclusive daily 5-ball game with 100% cash payout.',
      supportsCashOption: false,
      overallOdds: '1 in 6.8',
      tiers: [
        { match: '5 of 5 Numbers', prize: 'Rolling Jackpot ($10K+)', odds: '1 in 169,911' },
        { match: '4 of 5 Numbers', prize: '$75', odds: '1 in 1,307' },
        { match: '3 of 5 Numbers', prize: '$6', odds: '1 in 52' },
        { match: '2 of 5 Numbers', prize: '$1', odds: '1 in 7.8' },
      ],
    },
    'cowboy-draw': {
      drawDaysTime: 'Mon & Thu at 2:00 PM MT (Wyoming Lottery)',
      cutoffNote: 'Two 5-number plays from 1–45 per $5 ticket. Wyoming levies 0% state tax on winnings.',
      multiplierNote: 'Rolling cash jackpot starting at $250,000.',
      supportsCashOption: false,
      overallOdds: '1 in 9',
      tiers: [
        { match: '5 of 5 Numbers', prize: 'Rolling Jackpot ($250K+)', odds: '1 in 1,221,759' },
        { match: '4 of 5 Numbers', prize: '$1,000', odds: '1 in 6,109' },
        { match: '3 of 5 Numbers', prize: '$20', odds: '1 in 157' },
        { match: '2 of 5 Numbers', prize: '$5', odds: '1 in 13' },
      ],
    },
    'dakota-cash': {
      drawDaysTime: 'Wed & Sat at 9:05 PM CT (South Dakota Lottery)',
      cutoffNote: 'Select 5 numbers from 1–35 ($1 per play). South Dakota charges 0% state income tax.',
      multiplierNote: 'Rolling cash jackpot starting at $20,000 with optional EZ Match.',
      supportsCashOption: false,
      overallOdds: '1 in 7.8',
      tiers: [
        { match: '5 of 5 Numbers', prize: 'Rolling Jackpot ($20K+)', odds: '1 in 324,632' },
        { match: '4 of 5 Numbers', prize: '$150', odds: '1 in 2,164' },
        { match: '3 of 5 Numbers', prize: '$7', odds: '1 in 75' },
        { match: '2 of 5 Numbers', prize: '$1', odds: '1 in 9' },
      ],
    },
    'idaho-cash': {
      drawDaysTime: 'Daily at 8:00 PM MT (Idaho Lottery)',
      cutoffNote: 'Two lines of 5 numbers from 1–45 per $1 play. Rolling jackpot starts at $20,000.',
      multiplierNote: 'Idaho-exclusive daily 5-ball jackpot draw.',
      supportsCashOption: false,
      overallOdds: '1 in 9.6',
      tiers: [
        { match: '5 of 5 Numbers', prize: 'Rolling Jackpot ($20K+)', odds: '1 in 1,221,759' },
        { match: '4 of 5 Numbers', prize: '$200', odds: '1 in 6,109' },
        { match: '3 of 5 Numbers', prize: '$5', odds: '1 in 157' },
        { match: '2 of 5 Numbers', prize: '$1', odds: '1 in 13' },
      ],
    },
    'bank-a-million': {
      drawDaysTime: 'Wed & Sat at 11:00 PM ET (Virginia Lottery)',
      cutoffNote: 'Pick 6 numbers from 1–40 ($2 per play). Top prize pays $1,000,000 net AFTER required state & federal tax withholdings.',
      multiplierNote: 'Includes built-in net prize gross-up for matching all 6 numbers.',
      supportsCashOption: false,
      overallOdds: '1 in 18.3',
      tiers: [
        { match: '6 of 6 Main Numbers', prize: '$1,000,000 After Taxes', odds: '1 in 3,838,380' },
        { match: '5 of 6 + Bonus Ball', prize: '$500,000', odds: '1 in 639,730' },
        { match: '5 of 6 Main Numbers', prize: '$5,000', odds: '1 in 19,484' },
      ],
    },
    'jackpot-triple-play': {
      drawDaysTime: 'Tue & Fri at 11:15 PM ET (Florida Lottery)',
      cutoffNote: 'Three 6-number plays (1–46) per $1 ticket; optional Combo ($1) adds matches across all 3 lines.',
      multiplierNote: 'Starting $250,000 progressive Florida jackpot with 0% FL state tax.',
      supportsCashOption: true,
      overallOdds: '1 in 15 (Base)',
      tiers: [
        { match: '6 of 6 on Any Line', prize: 'Rolling Jackpot ($250K–$2M+)', odds: '1 in 3,122,273' },
        { match: '5 of 6 on Any Line', prize: '$1,000', odds: '1 in 13,009' },
        { match: '4 of 6 on Any Line', prize: '$25', odds: '1 in 267' },
        { match: '3 of 6 on Any Line', prize: '$1 Free Ticket', odds: '1 in 14' },
      ],
    },
  };

  if (STATE_JACKPOT_PROFILES[gSlug]) {
    const p = STATE_JACKPOT_PROFILES[gSlug];
    return {
      gameLabel: gameName,
      drawDaysTime: p.drawDaysTime!,
      cutoffNote: p.cutoffNote!,
      multiplierNote: p.multiplierNote!,
      supportsCashOption: Boolean(p.supportsCashOption),
      overallOdds: p.overallOdds,
      tiers: p.tiers,
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} prize payouts`, `${gameName} winning odds`, `${gameName} schedule`],
    };
  }

  // Generic single-state Cash 5 / Take 5 / 5-ball jackpot games
  if (/cash-?5|take-?5|hit-?5|match-?5|gimme-?5|gopher-?5|north-?5|rolling-cash|show-me-cash|bonus-match|natural-state|road-runner|montana-cash|super-kansas|wild-money/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Daily or Multi-Weekly State Lottery Drawing',
      cutoffNote: `${gameName} is a single-jurisdiction 5-ball draw game paying progressive jackpots or fixed cash tiers for matching 2 to 5 numbers.`,
      multiplierNote: 'Cash prizes paid in lump sum; subject to issuing jurisdiction claim deadlines and tax withholding.',
      supportsCashOption: false,
      overallOdds: '1 in 8 to 1 in 12',
      tiers: [
        { match: 'Match All 5 Numbers', prize: 'Rolling Cash Jackpot', odds: '1 in 142K – 1 in 575K' },
        { match: 'Match 4 Numbers', prize: '$100 – $500 Cash Tier', odds: '1 in 1,100 – 1 in 2,900' },
        { match: 'Match 3 Numbers', prize: '$5 – $20 Cash Tier', odds: '1 in 55 – 1 in 85' },
        { match: 'Match 2 Numbers', prize: '$1 – $2 / Free Play', odds: '1 in 8 – 1 in 12' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} 5 of 5 jackpot`, `${gameName} odds`, `${gameName} payouts`],
    };
  }

  // State 6-ball Lotto / Megabucks / Multi-Match / Canadian Regional 49 games
  if (/^lotto$|megabucks|hoosier-lotto|multi-match|multi-win|super-cash|colorado-lotto|ontario-49|bc-49|atlantic-49|western-49|lottario|qu-bec-max|qu-bec-49|western-max/.test(gSlug)) {
    return {
      gameLabel: gameName,
      drawDaysTime: 'Scheduled State / Provincial Evening Drawing',
      cutoffNote: `${gameName} is a regional 6-to-7 number jackpot draw governed by the issuing state or provincial lottery commission.`,
      multiplierNote: 'Provides rolling multi-tier jackpots plus secondary 3-match, 4-match, and 5-match cash payouts.',
      supportsCashOption: cLower === 'us',
      overallOdds: '1 in 6.5 to 1 in 30',
      tiers: [
        { match: 'Match All Main Numbers', prize: 'Top Progressive Jackpot', odds: 'Varies by 6/47–7/50 Matrix' },
        { match: 'Match 5 Numbers (+ Bonus)', prize: 'Secondary Major Cash Tier', odds: 'Published per Draw Pool' },
        { match: 'Match 4 Numbers', prize: 'Mid-Tier Fixed/Pari-mutuel Prize', odds: 'Approx. 1 in 600–1,000' },
        { match: 'Match 3 Numbers', prize: 'Entry Cash Prize / Replay', odds: 'Approx. 1 in 35–58' },
      ],
      relatedVariants: [],
      seoKeywordBoosters: [`${gameName} jackpot tiers`, `${gameName} draw schedule`, `${gameName} winning odds`],
    };
  }

  // Universal clean fallback derived accurately for regional / specialty games
  const variantMatches: RelatedSchemeVariant[] = [];
  if (sSlug === 'za' && gSlug === 'sa-lotto') {
    variantMatches.push(
      { label: 'SA Lotto Plus 1', slug: 'sa-lotto-plus-1', badge: 'Plus 1 Draw' },
      { label: 'SA Lotto Plus 2', slug: 'sa-lotto-plus-2', badge: 'Plus 2 Draw' }
    );
  } else if (sSlug === 'ie' && gSlug === 'irish-lotto') {
    variantMatches.push(
      { label: 'Irish Lotto Plus 1', slug: 'lotto-plus-1', badge: '€1M Draw' },
      { label: 'Irish Lotto Plus 2', slug: 'lotto-plus-2', badge: '€250K Draw' }
    );
  }

  return {
    gameLabel: gameName,
    drawDaysTime: `Scheduled ${gameName} Commission Draw`,
    cutoffNote: `Official results and prize division rules for ${gameName} are certified after each verified drawing.`,
    multiplierNote: 'Prizes scale by match division, ticket wager, and applicable bonus/multiplier add-ons.',
    supportsCashOption: /million|billion/i.test(gameName) || cLower === 'us',
    tiers: [
      { match: 'First Division (All Numbers Matched)', prize: 'Top Jackpot / Fixed Grand Prize', odds: 'Primary Draw Pool' },
      { match: 'Second Division (+ Bonus Match)', prize: 'High Secondary Cash Payout', odds: 'Published per Draw' },
      { match: 'Lower Partial Match Divisions', prize: 'Fixed Cash / Free Replay', odds: 'Certified Post-Draw' },
    ],
    relatedVariants: variantMatches,
    seoKeywordBoosters: [`${gameName} prize payouts`, `${gameName} winning odds`, `${gameName} next drawing time`],
  };
}
