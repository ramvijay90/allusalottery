import { BarChart3, Flame, Snowflake, Clock, Sparkles } from 'lucide-react';
import { computeComprehensiveStats, StatDrawItem } from '@/lib/lotteryStatistics';

interface GameStatsSummaryProps {
  stateName: string;
  gameName: string;
  gameSlug: string;
  history: StatDrawItem[];
}

function fmtShortUtc(iso: string): string {
  if (!iso) return '';
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      timeZone: 'UTC',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

/**
 * Pure Server-Side Rendered SEO Statistical Snapshot on the canonical Game Hub page.
 * Targets long-tail queries ("most common numbers last 20 draws", "hot and cold", "overdue due ratio",
 * "odd even split", "sum range", and Pick 3/4 positional digit trends) without duplicating URLs.
 */
export default function GameStatsSummary({
  stateName,
  gameName,
  gameSlug,
  history,
}: GameStatsSummaryProps) {
  if (!Array.isArray(history) || history.length < 3) return null;

  const stats20 = computeComprehensiveStats(history, 'last_20', gameSlug, gameName);
  const stats100 = computeComprehensiveStats(history, 'last_100', gameSlug, gameName);
  const topHot20 = stats20.hotNumbers.slice(0, 5);
  const topCold20 = stats20.coldNumbers.slice(0, 5);
  const topDue = [...stats100.overdueList]
    .sort((a, b) => b.dueRatio - a.dueRatio || b.drawsAgo - a.drawsAgo)
    .slice(0, 5);
  const topOddEven = stats100.oddEvenSplits[0];
  const topBonus = stats100.hotBonusNumbers.slice(0, 3);

  return (
    <section
      aria-label={`${stateName} ${gameName} Hot, Cold and Overdue Statistics`}
      className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-sm space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
            <BarChart3 size={20} />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-[#0f172a] tracking-tight">
              {stateName} {gameName} Hot, Cold &amp; Statistical Trends
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Verified analysis across <strong>Last {stats20.drawCount} Draws</strong> ({fmtShortUtc(stats20.fromDate)} – {fmtShortUtc(stats20.toDate)}) &amp;{' '}
              <strong>Last {stats100.drawCount} Draws</strong>
            </p>
          </div>
        </div>
        <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-black uppercase tracking-wider">
          {stats100.drawCount} Verified Draws Analyzed
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Most Common (Last 20 Draws) */}
        <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-900">
            <Flame size={15} className="text-amber-600 shrink-0" />
            <span>Most Common (Last {stats20.drawCount} Draws)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {topHot20.map((h) => (
              <div key={h.number} className="inline-flex items-center gap-1.5 bg-white border border-amber-200 rounded-xl px-2.5 py-1 shadow-xs">
                <span className="font-black text-sm text-[#0f172a]">{h.number}</span>
                <span className="text-[11px] font-bold text-amber-700">{h.count}x</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Top drawn in {stateName} {gameName} over the past {stats20.drawCount} official drawings.
            {stats100.hasBonusBall && topBonus.length > 0 && (
              <>
                {' '}Hot Bonus ({stats100.drawCount} draws):{' '}
                <strong className="text-[#0f172a]">
                  {topBonus.map((b) => `${b.number} (${b.count}x)`).join(', ')}
                </strong>
                .
              </>
            )}
          </p>
        </div>

        {/* Coolest / Least Frequent (Last 20 Draws) */}
        <div className="bg-sky-50/60 border border-sky-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-950">
            <Snowflake size={15} className="text-sky-600 shrink-0" />
            <span>Coldest Numbers (Last {stats20.drawCount} Draws)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {topCold20.map((c) => (
              <div key={c.number} className="inline-flex items-center gap-1.5 bg-white border border-sky-200 rounded-xl px-2.5 py-1 shadow-xs">
                <span className="font-black text-sm text-[#0f172a]">{c.number}</span>
                <span className="text-[11px] font-bold text-sky-700">{c.count}x</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Least frequently drawn selections during the latest {stats20.drawCount}-draw window.
          </p>
        </div>

        {/* Highest Overdue Ratio (Statistical Drought Index) */}
        <div className="bg-rose-50/60 border border-rose-200/80 rounded-2xl p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-950">
            <Clock size={15} className="text-rose-600 shrink-0" />
            <span>Highest Due Ratio (Overdue Index)</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {topDue.map((d) => (
              <div key={d.number} className="inline-flex items-center gap-1.5 bg-white border border-rose-200 rounded-xl px-2.5 py-1 shadow-xs">
                <span className="font-black text-sm text-[#0f172a]">{d.number}</span>
                <span className="text-[11px] font-bold text-rose-700">{d.drawsAgo}g ({d.dueRatio}x)</span>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-slate-600 leading-relaxed">
            Current draws-ago gap compared against each ball&apos;s average skip cycle across {stats100.drawCount} draws.
          </p>
        </div>
      </div>

      {/* Mode-Adaptive Pattern Benchmarks */}
      {stats100.mode !== 'alphanumeric' && (
        <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
            <Sparkles size={14} className="text-[#f59e0b]" />
            <span>Winning Pattern Benchmarks (Last {stats100.drawCount} Draws)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {stats100.sumStats && (
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Winning Sum Sweet Spot</div>
                <div className="text-sm font-black text-[#0f172a] mt-0.5">
                  {stats100.sumStats.sweetLow} – {stats100.sumStats.sweetHigh}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Avg {stats100.sumStats.avg} • Latest {stats100.sumStats.latestSum} ({stats100.sumStats.latestStatus})
                </div>
              </div>
            )}

            {topOddEven && (
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top Odd / Even Ratio</div>
                <div className="text-sm font-black text-[#0f172a] mt-0.5">{topOddEven.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Occurred in {topOddEven.percent}% of draws ({topOddEven.count}x)
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 p-3">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Carryover &amp; Neighbor Rate</div>
              <div className="text-sm font-black text-[#0f172a] mt-0.5">{stats100.repeatRatePercent}% Repeat Rate</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                {stats100.neighborRatePercent}% include ±1 neighbor from prior draw
              </div>
            </div>

            {stats100.positionalMatrix && stats100.positionalMatrix.length > 0 ? (
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Hottest Positional Digits</div>
                <div className="text-sm font-black text-[#0f172a] mt-0.5">
                  {stats100.positionalMatrix.map((p) => `${p.positionLabel}:${p.hottestDigit}`).join(' • ')}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Doubles/Repeats in {stats100.doublesOrRepeatsPercent ?? 0}% of draws
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl border border-slate-200 p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Consecutive Pairs</div>
                <div className="text-sm font-black text-[#0f172a] mt-0.5">{stats100.consecutivePairRatePercent}% of Draws</div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Include at least one adjacent pair (e.g. 24–25)
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
