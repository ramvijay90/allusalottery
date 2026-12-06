'use client';

import { useEffect, useMemo, useState } from 'react';
import { Star, Ticket, Share2, Check, Plus, Trash2, Copy } from 'lucide-react';
import {
  addSavedTicket,
  getSavedTickets,
  isGameSaved,
  removeSavedTicket,
  SAVED_LOTTERY_EVENT,
  SavedTicketItem,
  toggleSavedGame,
} from '@/lib/savedLotteryStore';

interface SaveGameButtonProps {
  stateSlug: string;
  gameSlug: string;
  stateName: string;
  gameName: string;
  latestNumbers: string[];
  latestBonusTokens?: string[];
  jackpot?: string;
  drawDateStr?: string;
}

function normalizeToken(tok: string): string {
  const s = tok.trim();
  if (/^\d+$/.test(s)) return String(parseInt(s, 10));
  return s.toUpperCase();
}

function parseUserTicketNumbers(raw: string, isSingleDigitPickGame: boolean): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (isSingleDigitPickGame && /^\d{2,5}$/.test(trimmed)) {
    return trimmed.split('');
  }
  return trimmed
    .split(/[\s,;|/-]+/)
    .map((x) => x.trim())
    .filter(Boolean)
    .slice(0, 10);
}

export default function SaveGameButton({
  stateSlug,
  gameSlug,
  stateName,
  gameName,
  latestNumbers,
  latestBonusTokens = [],
  jackpot,
  drawDateStr,
}: SaveGameButtonProps) {
  const [mounted, setMounted] = useState(false);
  const [saved, setSaved] = useState(false);
  const [tickets, setTickets] = useState<SavedTicketItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [numInput, setNumInput] = useState('');
  const [bonusInput, setBonusInput] = useState('');
  const [copied, setCopied] = useState(false);

  const isPickDigitGame = useMemo(
    () =>
      latestNumbers.length >= 2 &&
      latestNumbers.length <= 5 &&
      latestNumbers.every((n) => /^\d$/.test(String(n).trim())),
    [latestNumbers]
  );

  useEffect(() => {
    setMounted(true);
    const sync = () => {
      setSaved(isGameSaved(stateSlug, gameSlug));
      setTickets(
        getSavedTickets().filter((t) => t.stateSlug === stateSlug && t.gameSlug === gameSlug)
      );
    };
    sync();
    window.addEventListener(SAVED_LOTTERY_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(SAVED_LOTTERY_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [stateSlug, gameSlug]);

  const latestMainNorm = useMemo(
    () => new Set(latestNumbers.map((n) => normalizeToken(String(n)))),
    [latestNumbers]
  );
  const latestBonusNorm = useMemo(
    () => new Set(latestBonusTokens.map((n) => normalizeToken(String(n)))),
    [latestBonusTokens]
  );

  const handleToggleFavorite = () => {
    const nextState = toggleSavedGame({ stateSlug, gameSlug, stateName, gameName });
    setSaved(nextState);
  };

  const handleSaveTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedNums = parseUserTicketNumbers(numInput, isPickDigitGame);
    if (parsedNums.length === 0) return;

    addSavedTicket({
      stateSlug,
      gameSlug,
      stateName,
      gameName,
      numbers: parsedNums,
      powerBall: bonusInput.trim() || undefined,
    });
    setNumInput('');
    setBonusInput('');
  };

  const handleCopyShare = async () => {
    const bonusPart = latestBonusTokens.length > 0 ? ` + Bonus ${latestBonusTokens.join(', ')}` : '';
    const summary = `${gameName} (${stateName}${drawDateStr ? ` - ${drawDateStr}` : ''}): ${latestNumbers.join(' ')}${bonusPart}${jackpot ? ` | Jackpot: ${jackpot}` : ''} — Verify at https://allusalottery.com/results/${stateSlug}/${gameSlug}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard denials in sandboxed/private contexts
    }
  };

  const handleShareNative = async () => {
    const url = `https://allusalottery.com/results/${stateSlug}/${gameSlug}`;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${gameName} (${stateName}) Winning Numbers`,
          text: `${gameName}: ${latestNumbers.join(' ')}${latestBonusTokens.length ? ` + ${latestBonusTokens.join(', ')}` : ''}`,
          url,
        });
        return;
      } catch {
        // Fall through to copy
      }
    }
    handleCopyShare();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleToggleFavorite}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border ${
            mounted && saved
              ? 'bg-[#f59e0b] text-[#0f172a] border-[#f59e0b]'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-200'
          }`}
        >
          <Star size={14} className={mounted && saved ? 'fill-[#0f172a]' : ''} />
          <span>{mounted && saved ? 'Pinned Game' : 'Save Game'}</span>
        </button>

        <button
          type="button"
          onClick={() => setDrawerOpen((v) => !v)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer border ${
            drawerOpen || (mounted && tickets.length > 0)
              ? 'bg-[#0f172a] text-[#f59e0b] border-[#0f172a]'
              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
          }`}
        >
          <Ticket size={14} />
          <span>
            My Ticket{mounted && tickets.length > 0 ? ` (${tickets.length})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopyShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 transition-colors cursor-pointer"
        >
          {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
          <span>{copied ? 'Copied!' : 'Copy Result'}</span>
        </button>

        <button
          type="button"
          onClick={handleShareNative}
          aria-label={`Share ${gameName} winning numbers`}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-black bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 transition-colors cursor-pointer"
        >
          <Share2 size={14} />
        </button>
      </div>

      {/* Expandable Saved Tickets & Instant Match Checker Drawer */}
      {mounted && (drawerOpen || tickets.length > 0) && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          {drawerOpen && (
            <form onSubmit={handleSaveTicket} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={numInput}
                onChange={(e) => setNumInput(e.target.value)}
                placeholder={isPickDigitGame ? 'e.g. 482 or 4 8 2' : 'Main numbers e.g. 05 18 24 44 61'}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
              />
              {!isPickDigitGame && (
                <input
                  type="text"
                  value={bonusInput}
                  onChange={(e) => setBonusInput(e.target.value)}
                  placeholder="Bonus"
                  className="w-full sm:w-24 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold text-[#0f172a] focus:outline-none focus:ring-2 focus:ring-[#f59e0b]"
                />
              )}
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#0f172a] hover:bg-slate-800 text-[#f59e0b] text-xs font-black cursor-pointer shrink-0"
              >
                <Plus size={14} />
                <span>Save &amp; Check</span>
              </button>
            </form>
          )}

          {tickets.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-slate-500">
                <span>Saved Standing Tickets (Auto-Checked vs Latest Draw)</span>
              </div>
              {tickets.map((t) => {
                const matchedMainCount = isPickDigitGame
                  ? t.numbers.reduce(
                      (acc, n, i) =>
                        latestNumbers[i] !== undefined && normalizeToken(n) === normalizeToken(String(latestNumbers[i]))
                          ? acc + 1
                          : acc,
                      0
                    )
                  : t.numbers.filter((n) => latestMainNorm.has(normalizeToken(n))).length;

                const bonusHit = Boolean(t.powerBall && latestBonusNorm.has(normalizeToken(t.powerBall)));
                const isExactStraight =
                  isPickDigitGame &&
                  t.numbers.length === latestNumbers.length &&
                  matchedMainCount === latestNumbers.length;

                return (
                  <div
                    key={t.id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      {t.numbers.map((n, idx) => {
                        const hit = isPickDigitGame
                          ? latestNumbers[idx] !== undefined &&
                            normalizeToken(n) === normalizeToken(String(latestNumbers[idx]))
                          : latestMainNorm.has(normalizeToken(n));
                        return (
                          <span
                            key={`${t.id}-${idx}`}
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border ${
                              hit
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-slate-50 text-slate-700 border-slate-200'
                            }`}
                          >
                            {n}
                          </span>
                        );
                      })}
                      {t.powerBall && (
                        <span
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black border ${
                            bonusHit
                              ? 'bg-red-600 text-white border-red-600 ring-2 ring-emerald-400'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {t.powerBall}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase ${
                          isExactStraight || matchedMainCount >= 2 || bonusHit
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isExactStraight
                          ? 'Straight Match!'
                          : `${matchedMainCount}/${latestNumbers.length || t.numbers.length} Matched${
                              bonusHit ? ' + Bonus' : ''
                            }`}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeSavedTicket(t.id)}
                        aria-label="Remove saved ticket"
                        className="p-1 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
