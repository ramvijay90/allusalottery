'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Star, Ticket, X, ArrowRight } from 'lucide-react';
import {
  getSavedGames,
  getSavedTickets,
  SAVED_LOTTERY_EVENT,
  SavedGameItem,
  SavedTicketItem,
  toggleSavedGame,
} from '@/lib/savedLotteryStore';

interface LiveFavoriteGame {
  stateSlug: string;
  gameSlug: string;
  stateName: string;
  gameName: string;
  numbers: string[];
  bonusTokens: string[];
  jackpot: string;
  lastDrawDate: string | null;
}

function normalizeToken(tok: string): string {
  const s = tok.trim();
  if (/^\d+$/.test(s)) return String(parseInt(s, 10));
  return s.toUpperCase();
}

export default function MyFavoritesBar() {
  const [favGames, setFavGames] = useState<SavedGameItem[]>([]);
  const [savedTickets, setSavedTickets] = useState<SavedTicketItem[]>([]);
  const [liveMap, setLiveMap] = useState<Record<string, LiveFavoriteGame>>({});

  useEffect(() => {
    let active = true;

    const loadFavorites = async () => {
      const games = getSavedGames();
      const tickets = getSavedTickets();
      if (!active) return;
      setFavGames(games);
      setSavedTickets(tickets);

      const pairSet = new Set<string>();
      for (const g of games) pairSet.add(`${g.stateSlug}:${g.gameSlug}`);
      for (const t of tickets) pairSet.add(`${t.stateSlug}:${t.gameSlug}`);
      if (pairSet.size === 0) {
        setLiveMap({});
        return;
      }

      try {
        const res = await fetch(
          `/api/results-by-date?favorites=${encodeURIComponent(Array.from(pairSet).slice(0, 12).join(','))}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!active || !Array.isArray(data?.games)) return;
        const nextMap: Record<string, LiveFavoriteGame> = {};
        for (const item of data.games) {
          nextMap[`${item.stateSlug}:${item.gameSlug}`] = item;
        }
        setLiveMap(nextMap);
      } catch {
        // Silent fallback: keep local favorite cards visible
      }
    };

    loadFavorites();
    window.addEventListener(SAVED_LOTTERY_EVENT, loadFavorites);
    window.addEventListener('storage', loadFavorites);
    return () => {
      active = false;
      window.removeEventListener(SAVED_LOTTERY_EVENT, loadFavorites);
      window.removeEventListener('storage', loadFavorites);
    };
  }, []);

  if (favGames.length === 0 && savedTickets.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Your Pinned Games and Saved Tickets"
      className="container mx-auto px-4 -mt-10 mb-14"
    >
      <div className="bg-white rounded-3xl border border-amber-200/80 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <Star size={16} className="fill-amber-500 text-amber-500" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-black text-[#0f172a] leading-tight">
                My Pinned Games &amp; Saved Tickets
              </h2>
              <p className="text-[11px] font-medium text-slate-500">
                Live numbers auto-checked against your saved favorites
              </p>
            </div>
          </div>

          <Link
            href="/yesterday-results"
            prefetch={false}
            className="inline-flex items-center gap-1 text-xs font-black text-[#f59e0b] hover:text-amber-600"
          >
            <span>Yesterday&apos;s Draws</span>
            <ArrowRight size={13} />
          </Link>
        </div>

        {favGames.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {favGames.map((fav) => {
              const key = `${fav.stateSlug}:${fav.gameSlug}`;
              const live = liveMap[key];
              return (
                <div
                  key={key}
                  className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={`/results/${fav.stateSlug}/${fav.gameSlug}`}
                        prefetch={false}
                        className="font-black text-sm text-[#0f172a] hover:text-[#f59e0b] truncate block"
                      >
                        {fav.gameName}
                      </Link>
                      <span className="text-[11px] font-bold text-slate-500">
                        {fav.stateName}
                        {live?.lastDrawDate
                          ? ` • ${new Date(live.lastDrawDate).toLocaleDateString('en-US', {
                              timeZone: 'UTC',
                              month: 'short',
                              day: 'numeric',
                            })}`
                          : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedGame(fav)}
                      aria-label={`Unpin ${fav.gameName}`}
                      className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  </div>

                  {live && live.numbers.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {live.numbers.map((num, idx) => (
                        <span
                          key={`${key}-n-${idx}`}
                          className="w-7 h-7 rounded-full bg-white border border-slate-300 text-[#0f172a] font-black text-xs flex items-center justify-center shadow-xs"
                        >
                          {num}
                        </span>
                      ))}
                      {live.bonusTokens.map((b, idx) => (
                        <span
                          key={`${key}-b-${idx}`}
                          className="w-7 h-7 rounded-full bg-red-600 text-white font-black text-xs flex items-center justify-center shadow-xs"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400 font-medium">Loading latest draw...</span>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px] font-bold">
                    <span className="text-emerald-700">{live?.jackpot || 'Official Draw'}</span>
                    <Link
                      href={`/results/${fav.stateSlug}/${fav.gameSlug}`}
                      prefetch={false}
                      className="text-[#0f172a] hover:text-[#f59e0b] font-black"
                    >
                      Full Breakdown &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {savedTickets.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-slate-500">
              <Ticket size={13} className="text-[#f59e0b]" />
              <span>Saved Tickets Live Check</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {savedTickets.map((ticket) => {
                const live = liveMap[`${ticket.stateSlug}:${ticket.gameSlug}`];
                const liveNorm = new Set((live?.numbers || []).map((n) => normalizeToken(String(n))));
                const bonusNorm = new Set((live?.bonusTokens || []).map((b) => normalizeToken(String(b))));
                const hits = ticket.numbers.filter((n) => liveNorm.has(normalizeToken(n))).length;
                const bonusHit = Boolean(ticket.powerBall && bonusNorm.has(normalizeToken(ticket.powerBall)));

                return (
                  <Link
                    key={ticket.id}
                    href={`/results/${ticket.stateSlug}/${ticket.gameSlug}`}
                    prefetch={false}
                    className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 hover:bg-amber-50/40 border border-slate-200 rounded-xl px-3.5 py-2.5 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-black text-[#0f172a] truncate">
                        {ticket.gameName} ({ticket.stateName})
                      </div>
                      <div className="flex flex-wrap items-center gap-1 mt-1">
                        {ticket.numbers.map((n, i) => (
                          <span
                            key={`${ticket.id}-m-${i}`}
                            className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center border ${
                              liveNorm.has(normalizeToken(n))
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white text-slate-700 border-slate-200'
                            }`}
                          >
                            {n}
                          </span>
                        ))}
                        {ticket.powerBall && (
                          <span
                            className={`w-6 h-6 rounded-full text-[11px] font-black flex items-center justify-center border ${
                              bonusHit
                                ? 'bg-red-600 text-white border-red-600'
                                : 'bg-rose-50 text-rose-700 border-rose-200'
                            }`}
                          >
                            {ticket.powerBall}
                          </span>
                        )}
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-lg bg-[#0f172a] text-[#f59e0b] text-[10px] font-black uppercase">
                      {live ? `${hits} Matched${bonusHit ? ' + Bonus' : ''}` : 'View Draw'}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
