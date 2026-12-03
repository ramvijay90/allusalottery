'use client';

import { useMemo, useState } from 'react';
import {
  Activity,
  Award,
  CheckCircle2,
  Flame,
  Layers,
  Shuffle,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import {
  analyzeBallProfile,
  backtestTicket,
  ComprehensiveGameStats,
  StatDrawItem,
  StatWindowKey,
} from '@/lib/lotteryStatistics';

const WINDOW_OPTIONS: { key: StatWindowKey; label: string }[] = [
  { key: 'last_10', label: 'Last 10' },
  { key: 'last_20', label: 'Last 20' },
  { key: 'last_30_days', label: 'Last 30D' },
  { key: 'last_50', label: 'Last 50' },
  { key: 'last_100', label: 'Last 100' },
  { key: 'all', label: 'All Loaded' },
];

export function formatUtcShort(iso: string): string {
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

interface StatWindowBarProps {
  statWindow: StatWindowKey;
  onChange: (key: StatWindowKey) => void;
  stats: ComprehensiveGameStats;
}

export function StatWindowBar({ statWindow, onChange, stats }: StatWindowBarProps) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 mr-1">
          Sample Window:
        </span>
        {WINDOW_OPTIONS.map((opt) => {
          const active = statWindow === opt.key;
          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => onChange(opt.key)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
                active
                  ? 'bg-[#0f172a] text-[#f59e0b] shadow-sm'
                  : 'bg-white text-slate-700 hover:bg-slate-200 border border-slate-200'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      <div className="text-xs font-bold text-slate-600 flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
        <span>
          <strong className="text-[#0f172a]">{stats.windowLabel}</strong>
          {stats.fromDate && stats.toDate ? ` (${formatUtcShort(stats.fromDate)} – ${formatUtcShort(stats.toDate)})` : ''}
        </span>
      </div>
    </div>
  );
}

interface BallXRayCardProps {
  history: StatDrawItem[];
  stats: ComprehensiveGameStats;
  selectedBall: string;
  onSelectBall: (ball: string) => void;
}

export function BallXRayExplorer({ history, stats, selectedBall, onSelectBall }: BallXRayCardProps) {
  const activeBall = selectedBall && stats.allUniqueBalls.includes(selectedBall)
    ? selectedBall
    : stats.hotNumbers[0]?.number || stats.allUniqueBalls[0] || '';

  const profile = useMemo(
    () => analyzeBallProfile(history, activeBall, stats.mode),
    [history, activeBall, stats.mode]
  );

  if (!activeBall || !profile) return null;

  return (
    <div className="bg-gradient-to-br from-[#0f172a] to-[#1e293b] text-white rounded-3xl p-5 sm:p-6 border border-slate-800 shadow-lg space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
        <div>
          <div className="text-[10px] font-black uppercase tracking-widest text-[#f59e0b] flex items-center gap-1.5">
            <Target size={13} />
            <span>Interactive Number X-Ray</span>
          </div>
          <h4 className="text-lg sm:text-xl font-black tracking-tight mt-0.5">
            Deep Profile for Selection &ldquo;{profile.number}&rdquo;
          </h4>
          <p className="text-xs text-slate-300">
            Tap any ball below to reveal its drought cycle, companion numbers, and weekday edge across {stats.totalLoadedDraws} loaded draws.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 bg-white/10 border border-white/15 px-4 py-2 rounded-2xl">
          <span className="min-w-10 w-auto px-2.5 h-10 rounded-xl bg-amber-500 text-slate-950 font-black text-base flex items-center justify-center shadow-md">
            {profile.number}
          </span>
          <div className="text-xs">
            <div className="font-black text-white">{profile.totalHits} Total Hits ({profile.hitPercent}%)</div>
            <div className="text-slate-300 font-semibold">
              Due Index: <strong className={profile.dueRatio >= 1.5 ? 'text-rose-300' : 'text-emerald-300'}>{profile.dueRatio}x</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Tap Selector Pool */}
      <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
        {stats.allUniqueBalls.map((b) => {
          const isSel = b === profile.number;
          return (
            <button
              key={b}
              type="button"
              onClick={() => onSelectBall(b)}
              className={`min-w-8 w-auto px-2 h-8 rounded-lg text-xs font-black transition-all cursor-pointer ${
                isSel
                  ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-300 scale-105'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10'
              }`}
            >
              {b}
            </button>
          );
        })}
      </div>

      {/* Metrics + Companions + Weekdays */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2 text-xs">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Skip &amp; Drought Cycle</div>
          <div className="flex justify-between py-1 border-b border-white/10">
            <span className="text-slate-300">Current Drought:</span>
            <strong className="text-white">{profile.drawsAgo === 0 ? 'Drawn Latest' : `${profile.drawsAgo} Draws Ago`}</strong>
          </div>
          <div className="flex justify-between py-1 border-b border-white/10">
            <span className="text-slate-300">Average Skip Gap:</span>
            <strong className="text-amber-300">Every ~{profile.avgGap} Draws</strong>
          </div>
          <div className="flex justify-between py-1 border-b border-white/10">
            <span className="text-slate-300">Longest Drought Seen:</span>
            <strong className="text-rose-300">{profile.maxGap} Draws</strong>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-300">Last Drawn Date:</span>
            <strong className="text-white">{formatUtcShort(profile.lastDate)}</strong>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            Top Companion Selections (Co-Drawn)
          </div>
          {profile.companions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {profile.companions.map((comp) => (
                <button
                  key={comp.number}
                  type="button"
                  onClick={() => onSelectBall(comp.number)}
                  className="bg-white/10 hover:bg-amber-500 hover:text-slate-950 border border-white/15 px-2.5 py-1.5 rounded-xl font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Inspect companion ball"
                >
                  <span className="font-black">{comp.number}</span>
                  <span className="text-[10px] opacity-80">{comp.coOccurrences}x ({comp.coRatePercent}%)</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-slate-400">Single-selection draw (no paired main balls).</p>
          )}
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-2 text-xs">
          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">
            {profile.positionalCounts ? 'Slot Hits (Pos 1–N)' : 'Day-of-Week Edge'}
          </div>
          {profile.positionalCounts ? (
            <div className="grid grid-cols-2 gap-2">
              {profile.positionalCounts.map((cnt, idx) => (
                <div key={idx} className="bg-white/10 rounded-xl px-3 py-1.5 flex justify-between">
                  <span className="text-slate-300 font-bold">Pos {idx + 1}</span>
                  <strong className="text-amber-300">{cnt}x</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-1.5">
              {profile.weekdayBreakdown.slice(0, 5).map((w) => {
                const maxW = Math.max(...profile.weekdayBreakdown.map((x) => x.count), 1);
                return (
                  <div key={w.day} className="flex items-center gap-2">
                    <span className="w-8 font-black text-slate-300">{w.day}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${Math.round((w.count / maxW) * 100)}%` }} />
                    </div>
                    <span className="w-7 text-right font-bold text-slate-200">{w.count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface DeepStatsPanelProps {
  history: StatDrawItem[];
  gameName: string;
  stats: ComprehensiveGameStats;
  statWindow: StatWindowKey;
  onWindowChange: (key: StatWindowKey) => void;
  selectedBall: string;
  onSelectBall: (ball: string) => void;
}

export default function DeepStatsPanel({
  history,
  gameName,
  stats,
  statWindow,
  onWindowChange,
  selectedBall,
  onSelectBall,
}: DeepStatsPanelProps) {
  const defaultTicketStr = useMemo(() => {
    const latest = history[0]?.numbers || [];
    if (latest.length > 0) return latest.join(', ');
    return stats.hotNumbers.slice(0, 5).map((h) => h.number).join(', ');
  }, [history, stats.hotNumbers]);

  const [ticketText, setTicketText] = useState<string>('');
  const [bonusText, setBonusText] = useState<string>('');
  const activeTicketText = ticketText !== '' ? ticketText : defaultTicketStr;

  const parsedPicks = useMemo(
    () => activeTicketText.split(/[\s,;|/-]+/).map((s) => s.trim()).filter(Boolean).slice(0, 12),
    [activeTicketText]
  );

  const backtest = useMemo(
    () => backtestTicket(history, parsedPicks, bonusText, stats),
    [history, parsedPicks, bonusText, stats]
  );

  const pickPresetLength = Math.max(1, history[0]?.numbers?.length || 5);

  const applyHotMix = () => {
    const picks = stats.sortedFreq.slice(0, pickPresetLength).map((h) => h.number);
    setTicketText(picks.join(', '));
    if (stats.hasBonusBall && stats.hotBonusNumbers[0]) {
      setBonusText(stats.hotBonusNumbers[0].number);
    }
  };

  const applyOverdueMix = () => {
    const dueSorted = [...stats.overdueList].sort((a, b) => b.dueRatio - a.dueRatio || b.drawsAgo - a.drawsAgo);
    const picks = dueSorted.slice(0, pickPresetLength).map((d) => d.number);
    setTicketText(picks.join(', '));
    if (stats.hasBonusBall && stats.bonusOverdue[0]) {
      setBonusText(stats.bonusOverdue[0].number);
    }
  };

  const applyBalancedMix = () => {
    // 50% top hot + 50% highest overdue due-ratio
    const halfHot = Math.ceil(pickPresetLength / 2);
    const hotSet = stats.sortedFreq.slice(0, halfHot).map((h) => h.number);
    const dueCandidates = [...stats.overdueList]
      .sort((a, b) => b.dueRatio - a.dueRatio)
      .map((d) => d.number)
      .filter((n) => !hotSet.includes(n));
    const combined = [...hotSet, ...dueCandidates].slice(0, pickPresetLength);
    setTicketText(combined.join(', '));
    if (stats.hasBonusBall && stats.hotBonusNumbers[0]) {
      setBonusText(stats.hotBonusNumbers[0].number);
    }
  };

  return (
    <div className="p-5 sm:p-8 space-y-8">
      {/* Header & Sample Window Switcher */}
      <div className="space-y-4">
        <div>
          <h3 className="text-xl font-black text-[#0f172a] uppercase tracking-tight flex items-center gap-2">
            <Activity size={20} className="text-amber-500" />
            <span>{gameName} Deep Statistical Lab &amp; Backtester</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Test your numbers against verified history, inspect Sum Sweet Spots, Odd/Even splits, Positional Digits, and Number X-Ray connections.
          </p>
        </div>

        <StatWindowBar statWindow={statWindow} onChange={onWindowChange} stats={stats} />
      </div>

      {/* 1. Interactive Ticket History Backtester */}
      <div className="bg-gradient-to-br from-amber-50/90 via-white to-slate-50 border-2 border-amber-200/80 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-amber-200/60">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black uppercase tracking-wider mb-1.5">
              <Sparkles size={11} />
              <span>Ticket History Backtester &amp; Winner DNA</span>
            </div>
            <h4 className="text-lg font-black text-[#0f172a]">
              Test Your {gameName} Numbers Against {backtest.totalCheckedDraws} Past Drawings
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={applyBalancedMix}
              className="bg-[#0f172a] hover:bg-slate-800 text-amber-400 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Shuffle size={12} />
              <span>Smart Hybrid Mix</span>
            </button>
            <button
              type="button"
              onClick={applyHotMix}
              className="bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Flame size={12} />
              <span>Hot Mix</span>
            </button>
            <button
              type="button"
              onClick={applyOverdueMix}
              className="bg-rose-100 hover:bg-rose-200 text-rose-950 border border-rose-300 px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
            >
              <TrendingUp size={12} />
              <span>Due Ratio Mix</span>
            </button>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
              Your Main Selections (comma or space separated)
            </label>
            <input
              type="text"
              aria-label="Your Main Selections"
              value={activeTicketText}
              onChange={(e) => setTicketText(e.target.value)}
              placeholder="e.g. 5, 12, 24, 30, 40"
              className="w-full h-11 px-4 rounded-xl bg-white border-2 border-slate-200 focus:border-amber-500 focus:outline-none text-sm font-black text-[#0f172a]"
            />
          </div>
          {stats.hasBonusBall && (
            <div>
              <label className="block text-[10px] font-black uppercase tracking-wider text-slate-500 mb-1">
                Bonus / Powerball
              </label>
              <input
                type="text"
                aria-label="Bonus or Powerball number"
                value={bonusText}
                onChange={(e) => setBonusText(e.target.value)}
                placeholder="Optional"
                className="w-full h-11 px-4 rounded-xl bg-white border-2 border-slate-200 focus:border-red-500 focus:outline-none text-sm font-black text-red-700"
              />
            </div>
          )}
        </div>

        {/* Backtest Live Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Award size={14} className="text-amber-500" />
                <span>Historical Performance</span>
              </span>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                Best: {backtest.bestMainMatchCount} Match{backtest.bestMatchMatchedBonus ? ' + Bonus' : ''}
              </span>
            </div>

            {backtest.bestMatchDate && (
              <div className="bg-slate-50 rounded-xl p-3 border border-slate-100 text-xs">
                <div className="text-slate-500 font-bold">
                  Closest Historical Draw: <strong className="text-[#0f172a]">{formatUtcShort(backtest.bestMatchDate)}</strong>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {backtest.bestMatchDrawNumbers.map((n, i) => {
                    const matched = parsedPicks.map((p) => p.toUpperCase()).includes(String(n).toUpperCase());
                    return (
                      <span
                        key={i}
                        className={`min-w-7 w-auto px-2 h-7 rounded-lg text-xs font-black flex items-center justify-center ${
                          matched ? 'bg-emerald-600 text-white shadow-xs' : 'bg-white border border-slate-200 text-slate-700'
                        }`}
                      >
                        {n}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {backtest.matchBuckets.map((b) => (
                <div key={b.label} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
                  <span className="text-slate-500 font-bold">{b.label}: </span>
                  <strong className="text-[#0f172a]">{b.count}x</strong>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Layers size={14} className="text-amber-500" />
                <span>Winner DNA Pattern Score</span>
              </span>
              {backtest.dnaScore !== null && (
                <span
                  className={`text-xs font-black px-2.5 py-0.5 rounded-full border ${
                    backtest.dnaScore >= 75
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                      : backtest.dnaScore >= 50
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}
                >
                  {backtest.dnaScore}% Structural Match
                </span>
              )}
            </div>

            {backtest.dnaChecks.length > 0 ? (
              <div className="space-y-2">
                {backtest.dnaChecks.map((chk) => (
                  <div key={chk.label} className="flex items-center justify-between text-xs py-1 border-b border-slate-100 last:border-b-0">
                    <span className="font-bold text-slate-600">{chk.label}</span>
                    <span className="inline-flex items-center gap-1.5 font-black text-[#0f172a]">
                      <span>{chk.value}</span>
                      {chk.ideal ? (
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle size={14} className="text-amber-500 shrink-0" />
                      )}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Enter at least 2 numeric selections above to evaluate Odd/Even balance, Sum Sweet Spot, and spread against past draws.
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2. Mode-Specific Analytics: Positional Matrix (Pick 3/4/5) OR Structural Lotto Breakdown */}
      {stats.mode === 'digit_positional' && stats.positionalMatrix && (
        <div className="bg-white border-2 border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h4 className="text-lg font-black text-[#0f172a] uppercase tracking-tight">
                Positional Digit Matrix (P1–P{stats.positionalMatrix.length}) • {stats.windowLabel}
              </h4>
              <p className="text-xs text-slate-500">
                Inspect digit frequency (0–9) in each exact winning slot. Amber = Hottest Digit, Rose = Most Overdue in that slot.
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
              Doubles / Repeats: {stats.doublesOrRepeatsPercent ?? 0}% of draws
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {stats.positionalMatrix.map((slot) => (
              <div key={slot.positionLabel} className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-sm text-[#0f172a] uppercase">{slot.positionLabel}</span>
                  <div className="flex gap-1.5 text-[10px] font-black">
                    <span className="bg-amber-500 text-slate-950 px-2 py-0.5 rounded-full">Hot: {slot.hottestDigit}</span>
                    <span className="bg-rose-600 text-white px-2 py-0.5 rounded-full">Due: {slot.mostOverdueDigit}</span>
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {slot.digits.map((d) => {
                    const isHot = d.digit === slot.hottestDigit;
                    const isDue = d.digit === slot.mostOverdueDigit && !isHot;
                    return (
                      <button
                        key={d.digit}
                        type="button"
                        onClick={() => onSelectBall(d.digit)}
                        className={`p-2 rounded-xl text-center border transition-all cursor-pointer ${
                          isHot
                            ? 'bg-amber-100 border-amber-400 text-amber-950 shadow-xs'
                            : isDue
                              ? 'bg-rose-50 border-rose-300 text-rose-950'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400'
                        }`}
                      >
                        <div className="font-black text-sm">{d.digit}</div>
                        <div className="text-[10px] font-bold text-slate-500">{d.count}x</div>
                        <div className="text-[9px] font-bold text-slate-400">{d.drawsAgo}g</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats.mode !== 'alphanumeric' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Odd / Even & Low / High Balance */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
            <h4 className="text-base font-black text-[#0f172a] uppercase tracking-tight">
              Odd / Even &amp; Sum Range DNA ({stats.windowLabel})
            </h4>

            {stats.sumStats && (
              <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-black uppercase text-slate-500">Total Sum Range</span>
                  <span className="font-black text-[#0f172a]">
                    Latest Sum: {stats.sumStats.latestSum} ({stats.sumStats.latestStatus})
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Min</div>
                    <div className="font-black text-slate-800">{stats.sumStats.min}</div>
                  </div>
                  <div className="bg-emerald-50 rounded-xl p-2 border border-emerald-200 col-span-2">
                    <div className="text-[10px] text-emerald-700 font-bold uppercase">Winning Sweet Spot (70%)</div>
                    <div className="font-black text-emerald-950">{stats.sumStats.sweetLow} – {stats.sumStats.sweetHigh} (Avg {stats.sumStats.avg})</div>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-2 border border-slate-100">
                    <div className="text-[10px] text-slate-400 font-bold uppercase">Max</div>
                    <div className="font-black text-slate-800">{stats.sumStats.max}</div>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-xs font-black uppercase text-slate-600">Odd / Even Split Distribution</div>
              {stats.oddEvenSplits.slice(0, 5).map((item) => (
                <div key={item.label} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-slate-700">{item.label}</span>
                    <span className="text-[#0f172a] font-black">{item.percent}% ({item.count} draws)</span>
                  </div>
                  <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                    <div className="h-full bg-[#0f172a] rounded-full" style={{ width: `${item.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Carryover, Decade Clusters & Last Digits */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5">
            <h4 className="text-base font-black text-[#0f172a] uppercase tracking-tight">
              Carryover, Clusters &amp; Last Digits
            </h4>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-white border border-slate-200 rounded-2xl p-3">
                <div className="text-lg sm:text-xl font-black text-amber-600">{stats.repeatRatePercent}%</div>
                <div className="text-[10px] font-black uppercase text-slate-500 mt-0.5">Repeat From Last Draw</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-3">
                <div className="text-lg sm:text-xl font-black text-sky-600">{stats.neighborRatePercent}%</div>
                <div className="text-[10px] font-black uppercase text-slate-500 mt-0.5">Neighbor (±1) Hits</div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-3">
                <div className="text-lg sm:text-xl font-black text-emerald-600">
                  {stats.mode === 'digit_positional' ? `${stats.doublesOrRepeatsPercent ?? 0}%` : `${stats.consecutivePairRatePercent}%`}
                </div>
                <div className="text-[10px] font-black uppercase text-slate-500 mt-0.5">
                  {stats.mode === 'digit_positional' ? 'Doubles Rate' : 'Consecutive Pair'}
                </div>
              </div>
            </div>

            {stats.decadeBuckets.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-black uppercase text-slate-600">Number Range / Decade Clusters</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {stats.decadeBuckets.map((b) => (
                    <div key={b.label} className="bg-white border border-slate-200 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">{b.label}</span>
                      <span className="font-black text-[#0f172a]">{b.percent}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {stats.digitEndings.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-black uppercase text-slate-600">Last-Digit Ending Heatmap (_0 – _9)</div>
                <div className="grid grid-cols-5 gap-1.5">
                  {stats.digitEndings.map((d) => (
                    <div key={d.digit} className="bg-white border border-slate-200 rounded-xl py-1.5 px-2 text-center">
                      <div className="text-xs font-black text-[#0f172a]">_{d.digit}</div>
                      <div className="text-[10px] font-bold text-amber-700">{d.percent}%</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Momentum Shifts (Surging vs Cooling) when baseline differs from window */}
      {stats.sortedFreq.some((f) => f.momentumDelta !== null && Math.abs(f.momentumDelta) >= 4) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-black uppercase tracking-wider text-emerald-950 flex items-center gap-1.5">
              <TrendingUp size={15} className="text-emerald-600" />
              <span>Surging Momentum ({stats.windowLabel} vs Baseline)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...stats.sortedFreq]
                .filter((f) => (f.momentumDelta ?? 0) > 0)
                .sort((a, b) => (b.momentumDelta ?? 0) - (a.momentumDelta ?? 0))
                .slice(0, 6)
                .map((f) => (
                  <button
                    key={f.number}
                    type="button"
                    onClick={() => onSelectBall(f.number)}
                    className="bg-white border border-emerald-300 rounded-xl px-2.5 py-1 text-xs font-black text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{f.number}</span>
                    <span className="text-emerald-700">+{f.momentumDelta}%</span>
                  </button>
                ))}
            </div>
          </div>

          <div className="bg-slate-100/80 border border-slate-200 rounded-2xl p-4 space-y-2.5">
            <div className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              <TrendingDown size={15} className="text-slate-600" />
              <span>Cooling Trend ({stats.windowLabel} vs Baseline)</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {[...stats.sortedFreq]
                .filter((f) => (f.momentumDelta ?? 0) < 0)
                .sort((a, b) => (a.momentumDelta ?? 0) - (b.momentumDelta ?? 0))
                .slice(0, 6)
                .map((f) => (
                  <button
                    key={f.number}
                    type="button"
                    onClick={() => onSelectBall(f.number)}
                    className="bg-white border border-slate-300 rounded-xl px-2.5 py-1 text-xs font-black text-[#0f172a] flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{f.number}</span>
                    <span className="text-slate-600">{f.momentumDelta}%</span>
                  </button>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. Interactive Number X-Ray Explorer */}
      <BallXRayExplorer
        history={history}
        stats={stats}
        selectedBall={selectedBall}
        onSelectBall={onSelectBall}
      />
    </div>
  );
}
