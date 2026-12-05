export interface StatDrawItem {
  date: string | Date;
  numbers: string[];
  powerBall?: string;
  jackpot?: string;
}

/**
 * Extracts clean bonus/Powerball tokens from raw scraper strings while rejecting
 * non-ball labels (e.g. "Multiplier: 1.5") and corrupted multi-draw dumps.
 */
export function extractCleanBonusTokens(raw?: string): string[] {
  if (!raw) return [];
  const trimmed = String(raw).trim();
  if (!trimmed || /multiplier/i.test(trimmed)) return [];

  // Strip prefix labels like "Compl:", "Reintegro:", "Superzahl:", "Jolly:", "S.Star:"
  const cleaned = trimmed.replace(/[A-Za-z.]+\s*:\s*/g, '');
  const parts = cleaned
    .split(/[\s,/|]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0 && p.length <= 5 && /^[A-Za-z0-9]+$/.test(p) && !/^(?:official|none|null|na)$/i.test(p));

  if (parts.length === 0) return [];
  // Corrupted historical archive rows concatenated multiple draws; index 0 is the draw's real bonus ball
  if (parts.length > 3) return [parts[0]];
  return parts.slice(0, 2);
}

export function normalizeBonusString(raw?: string): string | undefined {
  const tokens = extractCleanBonusTokens(raw);
  return tokens.length > 0 ? tokens.join(', ') : undefined;
}

export type StatWindowKey = 'last_10' | 'last_20' | 'last_30_days' | 'last_50' | 'last_100' | 'all';

export type GameAnalysisMode = 'digit_positional' | 'alphanumeric' | 'lotto_balls';

export interface BallFrequencyStat {
  number: string;
  count: number;
  percent: number;
  momentumDelta: number | null; // % pts delta vs earlier baseline when enough history exists
}

export interface OverdueBallStat {
  number: string;
  drawsAgo: number;
  lastDate: string;
  totalHits: number;
  avgGap: number;
  maxGap: number;
  dueRatio: number;
  recentHits: boolean[]; // Index 0 = most recent draw (true if appeared)
}

export interface CompanionStat {
  number: string;
  coOccurrences: number;
  coRatePercent: number;
}

export interface BallProfileXRay {
  number: string;
  totalHits: number;
  hitPercent: number;
  drawsAgo: number;
  avgGap: number;
  maxGap: number;
  dueRatio: number;
  lastDate: string;
  companions: CompanionStat[];
  weekdayBreakdown: { day: string; count: number }[];
  positionalCounts?: number[]; // For Pick 3 / Pick 4 digit games
}

export interface PatternSplitItem {
  label: string;
  count: number;
  percent: number;
}

export interface DecadeBucketStat {
  label: string;
  count: number;
  percent: number;
}

export interface DigitEndingStat {
  digit: string;
  count: number;
  percent: number;
}

export interface PositionalDigitSlot {
  positionLabel: string;
  digits: { digit: string; count: number; percent: number; drawsAgo: number }[];
  hottestDigit: string;
  mostOverdueDigit: string;
}

export interface ComprehensiveGameStats {
  mode: GameAnalysisMode;
  windowKey: StatWindowKey;
  windowLabel: string;
  drawCount: number;
  totalLoadedDraws: number;
  fromDate: string;
  toDate: string;
  hasBonusBall: boolean;
  hotNumbers: BallFrequencyStat[];
  coldNumbers: BallFrequencyStat[];
  sortedFreq: BallFrequencyStat[];
  hotBonusNumbers: BallFrequencyStat[];
  coldBonusNumbers: BallFrequencyStat[];
  bonusOverdue: OverdueBallStat[];
  overdueList: OverdueBallStat[];
  allUniqueBalls: string[];
  oddEvenSplits: PatternSplitItem[];
  lowHighSplits: PatternSplitItem[];
  sumStats: {
    min: number;
    max: number;
    avg: number;
    sweetLow: number;
    sweetHigh: number;
    latestSum: number | null;
    latestStatus: 'Low' | 'Sweet Spot' | 'High' | null;
  } | null;
  repeatRatePercent: number;
  neighborRatePercent: number;
  consecutivePairRatePercent: number;
  decadeBuckets: DecadeBucketStat[];
  digitEndings: DigitEndingStat[];
  positionalMatrix: PositionalDigitSlot[] | null;
  doublesOrRepeatsPercent: number | null;
}

export interface TicketBacktestResult {
  totalCheckedDraws: number;
  bestMainMatchCount: number;
  bestMatchDate: string;
  bestMatchDrawNumbers: string[];
  bestMatchMatchedBonus: boolean;
  matchBuckets: { label: string; count: number }[];
  dnaScore: number | null; // 0-100 score when numeric
  dnaChecks: { label: string; value: string; ideal: boolean }[];
}

const WEEKDAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toIsoDate(d: string | Date): string {
  try {
    return new Date(d).toISOString();
  } catch {
    return '';
  }
}

function getWeekdayShortUTC(d: string | Date): string {
  try {
    return new Date(d).toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short' });
  } catch {
    return 'Mon';
  }
}

function normalizeStatToken(raw: string, mode: GameAnalysisMode): string {
  const s = String(raw || '').trim();
  if (!s || mode === 'alphanumeric') return s;
  if (/^\d+$/.test(s)) {
    return String(parseInt(s, 10));
  }
  return s;
}

export function sortDrawsDescending(draws: StatDrawItem[], mode?: GameAnalysisMode): StatDrawItem[] {
  return [...(draws || [])]
    .filter((d) => Array.isArray(d?.numbers) && d.numbers.length > 0 && d.date)
    .map((d) => ({
      ...d,
      numbers: mode ? d.numbers.map((n) => normalizeStatToken(n, mode)).filter(Boolean) : d.numbers,
      powerBall: d.powerBall ? (mode ? normalizeStatToken(d.powerBall, mode) : String(d.powerBall).trim()) : undefined,
    }))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/**
 * Automatically differentiates daily fixed-position digit games (Pick 3/4/5, Daily 3/4, Numbers, Win 4),
 * alphanumeric games (e.g. Powerball Xs & Os NFL team picks), and standard lotto ball pools.
 */
export function detectGameMode(
  drawsDesc: StatDrawItem[],
  gameSlug?: string,
  gameName?: string
): GameAnalysisMode {
  const sample = drawsDesc.slice(0, 10);
  if (sample.length === 0) return 'lotto_balls';

  const hasAlpha = sample.some((d) => d.numbers.some((n) => !/^\d+$/.test(String(n).trim())));
  if (hasAlpha) return 'alphanumeric';

  const isPickSlug = /pick-?\d|daily-?\d|cash-?\d|play-?\d|dc-?\d|win-?\d|numbers|tag|pega-?\d/i.test(
    `${gameSlug || ''} ${gameName || ''}`
  );
  const allSingleDigits = sample.every(
    (d) => d.numbers.length >= 2 && d.numbers.length <= 6 && d.numbers.every((n) => /^\d$/.test(String(n).trim()))
  );

  if (allSingleDigits && (isPickSlug || sample.some((d) => new Set(d.numbers).size < d.numbers.length))) {
    return 'digit_positional';
  }

  return 'lotto_balls';
}

export function getWindowLabel(windowKey: StatWindowKey, actualCount: number): string {
  switch (windowKey) {
    case 'last_10':
      return `Last ${Math.min(10, actualCount)} Draws`;
    case 'last_20':
      return `Last ${Math.min(20, actualCount)} Draws`;
    case 'last_30_days':
      return 'Last 30 Days';
    case 'last_50':
      return `Last ${Math.min(50, actualCount)} Draws`;
    case 'last_100':
      return `Last ${Math.min(100, actualCount)} Draws`;
    default:
      return `All ${actualCount} Loaded Draws`;
  }
}

export function sliceDrawsByWindow(drawsDesc: StatDrawItem[], windowKey: StatWindowKey): StatDrawItem[] {
  if (drawsDesc.length === 0) return [];
  switch (windowKey) {
    case 'last_10':
      return drawsDesc.slice(0, 10);
    case 'last_20':
      return drawsDesc.slice(0, 20);
    case 'last_30_days': {
      // Anchored deterministically to the latest draw's timestamp for strict SSR/client parity
      const latestMs = new Date(drawsDesc[0].date).getTime();
      const cutoffMs = latestMs - 30 * 24 * 60 * 60 * 1000;
      const sliced = drawsDesc.filter((d) => new Date(d.date).getTime() >= cutoffMs);
      return sliced.length > 0 ? sliced : drawsDesc.slice(0, Math.min(10, drawsDesc.length));
    }
    case 'last_50':
      return drawsDesc.slice(0, 50);
    case 'last_100':
      return drawsDesc.slice(0, 100);
    default:
      return drawsDesc;
  }
}

function buildGapMetrics(
  drawsDesc: StatDrawItem[],
  extractor: (draw: StatDrawItem) => string[],
  streakSamples = 12
): OverdueBallStat[] {
  const indexMap = new Map<string, number[]>();
  const lastDateMap = new Map<string, string>();

  drawsDesc.forEach((draw, idx) => {
    const tokens = Array.from(new Set(extractor(draw)));
    for (const token of tokens) {
      if (!token) continue;
      if (!lastDateMap.has(token)) {
        lastDateMap.set(token, toIsoDate(draw.date));
      }
      const list = indexMap.get(token) || [];
      list.push(idx);
      indexMap.set(token, list);
    }
  });

  const windowDraws = drawsDesc.slice(0, streakSamples);
  const results: OverdueBallStat[] = [];

  for (const [number, indices] of indexMap.entries()) {
    const drawsAgo = indices[0];
    let sumGaps = 0;
    let maxGap = drawsAgo;
    for (let i = 1; i < indices.length; i++) {
      const gap = indices[i] - indices[i - 1] - 1;
      sumGaps += gap;
      if (gap > maxGap) maxGap = gap;
    }
    const avgGap =
      indices.length > 1
        ? +(sumGaps / (indices.length - 1)).toFixed(1)
        : drawsDesc.length > indices[0]
          ? +(drawsDesc.length / Math.max(1, indices.length)).toFixed(1)
          : 0;
    const dueRatio = avgGap > 0 ? +(drawsAgo / avgGap).toFixed(2) : 0;
    const recentHits = windowDraws.map((d) => extractor(d).includes(number));

    results.push({
      number,
      drawsAgo,
      lastDate: lastDateMap.get(number) || '',
      totalHits: indices.length,
      avgGap,
      maxGap,
      dueRatio,
      recentHits,
    });
  }

  return results.sort((a, b) => b.drawsAgo - a.drawsAgo || b.dueRatio - a.dueRatio);
}

function compareBallTokens(a: string, b: string): number {
  const na = Number(a);
  const nb = Number(b);
  if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
  return a.localeCompare(b);
}

export function computeComprehensiveStats(
  rawDraws: StatDrawItem[],
  windowKey: StatWindowKey = 'last_20',
  gameSlug?: string,
  gameName?: string
): ComprehensiveGameStats {
  const rawSorted = sortDrawsDescending(rawDraws);
  const mode = detectGameMode(rawSorted, gameSlug, gameName);
  const drawsDesc = sortDrawsDescending(rawSorted, mode);
  const windowDraws = sliceDrawsByWindow(drawsDesc, windowKey);
  const totalDraws = windowDraws.length;

  const freqMap: Record<string, number> = {};
  const bonusFreqMap: Record<string, number> = {};

  for (const d of windowDraws) {
    // In digit positional games, count unique digits present per draw for fair draw-percentage, or total ball appearances
    const seenMain = mode === 'digit_positional' ? Array.from(new Set(d.numbers)) : d.numbers;
    for (const num of seenMain) {
      freqMap[num] = (freqMap[num] || 0) + 1;
    }
    for (const pb of extractCleanBonusTokens(d.powerBall)) {
      bonusFreqMap[pb] = (bonusFreqMap[pb] || 0) + 1;
    }
  }

  // Compute momentum delta against the full loaded baseline when window < totalLoadedDraws
  const baselineFreq: Record<string, number> = {};
  if (drawsDesc.length > totalDraws && drawsDesc.length >= 25) {
    for (const d of drawsDesc) {
      const seen = mode === 'digit_positional' ? Array.from(new Set(d.numbers)) : d.numbers;
      for (const n of seen) baselineFreq[n] = (baselineFreq[n] || 0) + 1;
    }
  }

  const sortedFreq: BallFrequencyStat[] = Object.entries(freqMap)
    .map(([number, count]) => {
      const pct = totalDraws > 0 ? Math.round((count / totalDraws) * 100) : 0;
      const basePct =
        drawsDesc.length > totalDraws && drawsDesc.length >= 25
          ? Math.round(((baselineFreq[number] || 0) / drawsDesc.length) * 100)
          : null;
      return {
        number,
        count,
        percent: pct,
        momentumDelta: basePct !== null ? pct - basePct : null,
      };
    })
    .sort((a, b) => b.count - a.count || compareBallTokens(a.number, b.number));

  const hotNumbers = sortedFreq.slice(0, 6);
  const coldNumbers = [...sortedFreq].sort((a, b) => a.count - b.count || compareBallTokens(a.number, b.number)).slice(0, 6);

  const sortedBonusFreq: BallFrequencyStat[] = Object.entries(bonusFreqMap)
    .map(([number, count]) => ({
      number,
      count,
      percent: totalDraws > 0 ? Math.round((count / totalDraws) * 100) : 0,
      momentumDelta: null,
    }))
    .sort((a, b) => b.count - a.count || compareBallTokens(a.number, b.number));

  const overdueList = buildGapMetrics(drawsDesc, (d) => d.numbers, 12);
  const bonusOverdue = buildGapMetrics(
    drawsDesc,
    (d) => extractCleanBonusTokens(d.powerBall),
    12
  );

  // Numeric Structural Patterns (Odd/Even, Low/High, Sums, Repeats, Neighbors, Decades, Endings)
  const oddEvenMap: Record<string, number> = {};
  const lowHighMap: Record<string, number> = {};
  const sums: number[] = [];
  const digitEndingMap: Record<string, number> = {};
  let maxNumericBall = 0;

  if (mode !== 'alphanumeric') {
    for (const d of drawsDesc.slice(0, 100)) {
      for (const n of d.numbers) {
        const val = parseInt(n, 10);
        if (!Number.isNaN(val) && val > maxNumericBall) maxNumericBall = val;
      }
    }
  }
  const midpoint = mode === 'digit_positional' ? 4 : Math.max(1, Math.floor(maxNumericBall / 2));

  let repeatHits = 0;
  let neighborHits = 0;
  let consecutivePairHits = 0;
  let doublesCount = 0;

  for (let i = 0; i < windowDraws.length; i++) {
    const curr = windowDraws[i];
    if (mode === 'alphanumeric') continue;

    const nums = curr.numbers.map((n) => parseInt(n, 10)).filter((v) => !Number.isNaN(v));
    if (nums.length === 0) continue;

    let oddCount = 0;
    let evenCount = 0;
    let lowCount = 0;
    let sum = 0;

    for (const v of nums) {
      sum += v;
      if (v % 2 === 0) evenCount++;
      else oddCount++;
      if (v <= midpoint) lowCount++;
      const lastDigit = String(Math.abs(v) % 10);
      digitEndingMap[lastDigit] = (digitEndingMap[lastDigit] || 0) + 1;
    }

    const highCount = nums.length - lowCount;
    const oeKey = `${oddCount} Odd / ${evenCount} Even`;
    oddEvenMap[oeKey] = (oddEvenMap[oeKey] || 0) + 1;

    const lhKey = `${lowCount} Low / ${highCount} High`;
    lowHighMap[lhKey] = (lowHighMap[lhKey] || 0) + 1;

    sums.push(sum);

    if (mode === 'digit_positional' && new Set(nums).size < nums.length) {
      doublesCount++;
    }

    if (mode === 'lotto_balls') {
      const sortedVals = Array.from(new Set(nums)).sort((a, b) => a - b);
      let hasConsec = false;
      for (let k = 1; k < sortedVals.length; k++) {
        if (sortedVals[k] - sortedVals[k - 1] === 1) {
          hasConsec = true;
          break;
        }
      }
      if (hasConsec) consecutivePairHits++;
    }

    if (i + 1 < windowDraws.length) {
      const prevNums = windowDraws[i + 1].numbers.map((n) => parseInt(n, 10)).filter((v) => !Number.isNaN(v));
      const prevSet = new Set(prevNums);
      if (nums.some((v) => prevSet.has(v))) repeatHits++;
      if (nums.some((v) => prevSet.has(v - 1) || prevSet.has(v + 1))) neighborHits++;
    }
  }

  const oddEvenSplits: PatternSplitItem[] = Object.entries(oddEvenMap)
    .map(([label, count]) => ({ label, count, percent: totalDraws > 0 ? Math.round((count / totalDraws) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);

  const lowHighSplits: PatternSplitItem[] = Object.entries(lowHighMap)
    .map(([label, count]) => ({ label, count, percent: totalDraws > 0 ? Math.round((count / totalDraws) * 100) : 0 }))
    .sort((a, b) => b.count - a.count);

  let sumStats: ComprehensiveGameStats['sumStats'] = null;
  if (sums.length > 0 && mode !== 'alphanumeric') {
    const latestSum = sums[0];
    const ascSums = [...sums].sort((a, b) => a - b);
    const min = ascSums[0];
    const max = ascSums[ascSums.length - 1];
    const avg = Math.round(ascSums.reduce((acc, s) => acc + s, 0) / ascSums.length);
    const sweetLow = ascSums[Math.floor(ascSums.length * 0.15)] ?? min;
    const sweetHigh = ascSums[Math.min(ascSums.length - 1, Math.ceil(ascSums.length * 0.85))] ?? max;
    const latestStatus = latestSum < sweetLow ? 'Low' : latestSum > sweetHigh ? 'High' : 'Sweet Spot';
    sumStats = { min, max, avg, sweetLow, sweetHigh, latestSum, latestStatus };
  }

  const pairDenom = Math.max(1, windowDraws.length - 1);
  const repeatRatePercent = windowDraws.length > 1 ? Math.round((repeatHits / pairDenom) * 100) : 0;
  const neighborRatePercent = windowDraws.length > 1 ? Math.round((neighborHits / pairDenom) * 100) : 0;
  const consecutivePairRatePercent =
    mode === 'lotto_balls' && totalDraws > 0 ? Math.round((consecutivePairHits / totalDraws) * 100) : 0;

  // Decade clusters (1-10, 11-20, 21-30, ...)
  const decadeBuckets: DecadeBucketStat[] = [];
  if (mode === 'lotto_balls' && maxNumericBall > 9) {
    const numBuckets = Math.min(10, Math.ceil(maxNumericBall / 10));
    const counts = new Array(numBuckets).fill(0);
    let totalBallsCounted = 0;
    for (const d of windowDraws) {
      for (const token of d.numbers) {
        const val = parseInt(token, 10);
        if (Number.isNaN(val)) continue;
        const bIdx = val <= 0 ? 0 : Math.min(numBuckets - 1, Math.floor((val - 1) / 10));
        counts[bIdx]++;
        totalBallsCounted++;
      }
    }
    for (let b = 0; b < numBuckets; b++) {
      const start = b * 10 + 1;
      const end = (b + 1) * 10;
      decadeBuckets.push({
        label: `${start}–${end}`,
        count: counts[b],
        percent: totalBallsCounted > 0 ? Math.round((counts[b] / totalBallsCounted) * 100) : 0,
      });
    }
  }

  const totalEndingBalls = Object.values(digitEndingMap).reduce((s, c) => s + c, 0);
  const digitEndings: DigitEndingStat[] =
    mode === 'alphanumeric'
      ? []
      : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => ({
          digit,
          count: digitEndingMap[digit] || 0,
          percent: totalEndingBalls > 0 ? Math.round(((digitEndingMap[digit] || 0) / totalEndingBalls) * 100) : 0,
        }));

  // Positional Matrix for Pick 3 / Pick 4 / Pick 5 games
  let positionalMatrix: PositionalDigitSlot[] | null = null;
  if (mode === 'digit_positional' && windowDraws.length > 0) {
    const slotCount = windowDraws[0].numbers.length;
    positionalMatrix = [];
    for (let slot = 0; slot < slotCount; slot++) {
      const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => {
        let count = 0;
        let drawsAgo = drawsDesc.length;
        for (const wd of windowDraws) {
          if (String(wd.numbers[slot] ?? '').trim() === digit) count++;
        }
        for (let idx = 0; idx < drawsDesc.length; idx++) {
          if (String(drawsDesc[idx].numbers[slot] ?? '').trim() === digit) {
            drawsAgo = idx;
            break;
          }
        }
        return {
          digit,
          count,
          percent: totalDraws > 0 ? Math.round((count / totalDraws) * 100) : 0,
          drawsAgo,
        };
      });
      const hottest = [...digits].sort((a, b) => b.count - a.count)[0]?.digit || '0';
      const overdue = [...digits].sort((a, b) => b.drawsAgo - a.drawsAgo)[0]?.digit || '0';
      positionalMatrix.push({
        positionLabel: `Pos ${slot + 1}`,
        digits,
        hottestDigit: hottest,
        mostOverdueDigit: overdue,
      });
    }
  }

  const allUniqueBalls = overdueList.map((o) => o.number).sort(compareBallTokens);

  return {
    mode,
    windowKey,
    windowLabel: getWindowLabel(windowKey, totalDraws),
    drawCount: totalDraws,
    totalLoadedDraws: drawsDesc.length,
    fromDate: windowDraws.length > 0 ? toIsoDate(windowDraws[windowDraws.length - 1].date) : '',
    toDate: windowDraws.length > 0 ? toIsoDate(windowDraws[0].date) : '',
    hasBonusBall: sortedBonusFreq.length > 0,
    hotNumbers,
    coldNumbers,
    sortedFreq,
    hotBonusNumbers: sortedBonusFreq.slice(0, 5),
    coldBonusNumbers: [...sortedBonusFreq].sort((a, b) => a.count - b.count || compareBallTokens(a.number, b.number)).slice(0, 5),
    bonusOverdue,
    overdueList,
    allUniqueBalls,
    oddEvenSplits,
    lowHighSplits,
    sumStats,
    repeatRatePercent,
    neighborRatePercent,
    consecutivePairRatePercent,
    decadeBuckets,
    digitEndings,
    positionalMatrix,
    doublesOrRepeatsPercent: mode === 'digit_positional' && totalDraws > 0 ? Math.round((doublesCount / totalDraws) * 100) : null,
  };
}

export function analyzeBallProfile(
  rawDraws: StatDrawItem[],
  targetBall: string,
  mode?: GameAnalysisMode
): BallProfileXRay | null {
  const rawSorted = sortDrawsDescending(rawDraws);
  if (rawSorted.length === 0 || !targetBall) return null;

  const detectedMode = mode || detectGameMode(rawSorted);
  const drawsDesc = sortDrawsDescending(rawSorted, detectedMode);
  const cleanTarget = normalizeStatToken(targetBall, detectedMode);
  const hitIndices: number[] = [];
  const companionCounts: Record<string, number> = {};
  const weekdayMap: Record<string, number> = {};
  const slotLen = drawsDesc[0]?.numbers.length || 0;
  const positionalCounts = detectedMode === 'digit_positional' ? new Array(slotLen).fill(0) : undefined;

  drawsDesc.forEach((draw, idx) => {
    const cleanNums = draw.numbers.map((n) => String(n).trim());
    if (cleanNums.includes(cleanTarget)) {
      hitIndices.push(idx);
      const wDay = getWeekdayShortUTC(draw.date);
      weekdayMap[wDay] = (weekdayMap[wDay] || 0) + 1;

      if (positionalCounts) {
        cleanNums.forEach((n, pos) => {
          if (n === cleanTarget && pos < positionalCounts.length) positionalCounts[pos]++;
        });
      }

      const uniquePeers = Array.from(new Set(cleanNums));
      for (const peer of uniquePeers) {
        if (peer !== cleanTarget) {
          companionCounts[peer] = (companionCounts[peer] || 0) + 1;
        }
      }
    }
  });

  if (hitIndices.length === 0) return null;

  const drawsAgo = hitIndices[0];
  let sumGaps = 0;
  let maxGap = drawsAgo;
  for (let i = 1; i < hitIndices.length; i++) {
    const g = hitIndices[i] - hitIndices[i - 1] - 1;
    sumGaps += g;
    if (g > maxGap) maxGap = g;
  }
  const avgGap =
    hitIndices.length > 1
      ? +(sumGaps / (hitIndices.length - 1)).toFixed(1)
      : +(drawsDesc.length / hitIndices.length).toFixed(1);
  const dueRatio = avgGap > 0 ? +(drawsAgo / avgGap).toFixed(2) : 0;

  const companions: CompanionStat[] = Object.entries(companionCounts)
    .map(([number, coOccurrences]) => ({
      number,
      coOccurrences,
      coRatePercent: Math.round((coOccurrences / hitIndices.length) * 100),
    }))
    .sort((a, b) => b.coOccurrences - a.coOccurrences || compareBallTokens(a.number, b.number))
    .slice(0, 6);

  const weekdayBreakdown = WEEKDAY_ORDER
    .filter((day) => (weekdayMap[day] || 0) > 0)
    .map((day) => ({ day, count: weekdayMap[day] || 0 }));

  return {
    number: cleanTarget,
    totalHits: hitIndices.length,
    hitPercent: Math.round((hitIndices.length / drawsDesc.length) * 100),
    drawsAgo,
    avgGap,
    maxGap,
    dueRatio,
    lastDate: toIsoDate(drawsDesc[drawsAgo].date),
    companions,
    weekdayBreakdown,
    positionalCounts,
  };
}

export function backtestTicket(
  rawDraws: StatDrawItem[],
  pickedNumbers: string[],
  pickedBonus?: string,
  stats?: ComprehensiveGameStats
): TicketBacktestResult {
  const rawSorted = sortDrawsDescending(rawDraws);
  const mode = stats?.mode || detectGameMode(rawSorted);
  const drawsDesc = sortDrawsDescending(rawSorted, mode);
  const cleanPicks = pickedNumbers.map((s) => s.trim().toUpperCase()).filter(Boolean);
  const cleanBonus = pickedBonus ? pickedBonus.trim().toUpperCase() : '';

  const matchCounts: Record<number, number> = {};
  let bonusMatches = 0;
  let bestMainMatchCount = -1;
  let bestMatchDate = '';
  let bestMatchDrawNumbers: string[] = [];
  let bestMatchMatchedBonus = false;

  for (const draw of drawsDesc) {
    const drawTokens = draw.numbers.map((s) => s.trim().toUpperCase());
    let hits = 0;

    if (mode === 'digit_positional') {
      // Exact positional OR boxed frequency match count
      const remaining = [...drawTokens];
      for (const p of cleanPicks) {
        const idx = remaining.indexOf(p);
        if (idx >= 0) {
          hits++;
          remaining.splice(idx, 1);
        }
      }
    } else {
      const pickSet = new Set(cleanPicks.map((p) => (Number.isNaN(Number(p)) ? p : String(parseInt(p, 10)))));
      const drawNormSet = new Set(drawTokens.map((t) => (Number.isNaN(Number(t)) ? t : String(parseInt(t, 10)))));
      for (const p of pickSet) {
        if (drawNormSet.has(p)) hits++;
      }
    }

    const drawBonusTokens = extractCleanBonusTokens(draw.powerBall).map((t) => t.toUpperCase());
    const bonusHit =
      Boolean(cleanBonus) &&
      drawBonusTokens.some(
        (pbNorm) => cleanBonus === pbNorm || (!Number.isNaN(Number(cleanBonus)) && !Number.isNaN(Number(pbNorm)) && Number(cleanBonus) === Number(pbNorm))
      );

    if (hits > 0) {
      matchCounts[hits] = (matchCounts[hits] || 0) + 1;
    }
    if (bonusHit) bonusMatches++;

    if (hits > bestMainMatchCount || (hits === bestMainMatchCount && bonusHit && !bestMatchMatchedBonus)) {
      bestMainMatchCount = hits;
      bestMatchDate = toIsoDate(draw.date);
      bestMatchDrawNumbers = draw.numbers;
      bestMatchMatchedBonus = bonusHit;
    }
  }

  const maxTier = Math.max(3, cleanPicks.length);
  const matchBuckets: { label: string; count: number }[] = [];
  for (let m = maxTier; m >= 2; m--) {
    if ((matchCounts[m] || 0) > 0 || m <= cleanPicks.length) {
      matchBuckets.push({ label: `${m} Ball Match`, count: matchCounts[m] || 0 });
    }
  }
  if (cleanBonus) {
    matchBuckets.push({ label: 'Bonus Hit', count: bonusMatches });
  }

  // Winner DNA Fit Score (numeric picks only)
  const numericPicks = cleanPicks.map((p) => parseInt(p, 10)).filter((v) => !Number.isNaN(v));
  const dnaChecks: { label: string; value: string; ideal: boolean }[] = [];
  let dnaScore: number | null = null;

  if (mode !== 'alphanumeric' && numericPicks.length >= 2) {
    const odds = numericPicks.filter((v) => v % 2 !== 0).length;
    const evens = numericPicks.length - odds;
    const balancedOE = odds > 0 && evens > 0;
    dnaChecks.push({
      label: 'Odd / Even Balance',
      value: `${odds} Odd / ${evens} Even`,
      ideal: balancedOE,
    });

    const ticketSum = numericPicks.reduce((a, b) => a + b, 0);
    const inSweetSpot = stats?.sumStats ? ticketSum >= stats.sumStats.sweetLow && ticketSum <= stats.sumStats.sweetHigh : true;
    dnaChecks.push({
      label: 'Sum Total Range',
      value: stats?.sumStats ? `${ticketSum} (Ideal ${stats.sumStats.sweetLow}–${stats.sumStats.sweetHigh})` : `${ticketSum}`,
      ideal: inSweetSpot,
    });

    if (mode === 'lotto_balls') {
      const sortedU = Array.from(new Set(numericPicks)).sort((a, b) => a - b);
      let consecPairs = 0;
      for (let i = 1; i < sortedU.length; i++) {
        if (sortedU[i] - sortedU[i - 1] === 1) consecPairs++;
      }
      const goodSpread = consecPairs <= 1 && sortedU.length === numericPicks.length;
      dnaChecks.push({
        label: 'Number Spread & Uniqueness',
        value: sortedU.length < numericPicks.length ? 'Contains Duplicates' : `${consecPairs} Consecutive Pair(s)`,
        ideal: goodSpread,
      });

      const endingSet = new Set(numericPicks.map((n) => Math.abs(n) % 10));
      const goodEndings = endingSet.size >= Math.max(2, Math.floor(numericPicks.length * 0.6));
      dnaChecks.push({
        label: 'Last-Digit Variety',
        value: `${endingSet.size} Unique Endings`,
        ideal: goodEndings,
      });
    }

    const passed = dnaChecks.filter((c) => c.ideal).length;
    dnaScore = Math.round((passed / Math.max(1, dnaChecks.length)) * 100);
  }

  return {
    totalCheckedDraws: drawsDesc.length,
    bestMainMatchCount: Math.max(0, bestMainMatchCount),
    bestMatchDate,
    bestMatchDrawNumbers,
    bestMatchMatchedBonus,
    matchBuckets,
    dnaScore,
    dnaChecks,
  };
}
