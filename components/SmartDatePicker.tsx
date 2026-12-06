'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface SmartDatePickerProps {
  availableDates: string[]; // YYYY-MM-DD
  selectedDate?: string;
  onSelectDate?: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function SmartDatePicker({
  availableDates,
  selectedDate,
  onSelectDate,
}: SmartDatePickerProps) {
  const router = useRouter();
  const initialRef = useMemo(() => {
    if (selectedDate && /^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      const [y, m] = selectedDate.split('-').map((n) => parseInt(n, 10));
      return new Date(Date.UTC(y, m - 1, 1));
    }
    const latest = availableDates[0];
    if (latest && /^\d{4}-\d{2}-\d{2}$/.test(latest)) {
      const [y, m] = latest.split('-').map((n) => parseInt(n, 10));
      return new Date(Date.UTC(y, m - 1, 1));
    }
    const now = new Date();
    return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  }, [selectedDate, availableDates]);

  const [viewYear, setViewYear] = useState(initialRef.getUTCFullYear());
  const [viewMonth, setViewMonth] = useState(initialRef.getUTCMonth()); // 0..11

  const availableSet = useMemo(() => new Set(availableDates), [availableDates]);

  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
  const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();

  const shiftMonth = (delta: number) => {
    const next = new Date(Date.UTC(viewYear, viewMonth + delta, 1));
    setViewYear(next.getUTCFullYear());
    setViewMonth(next.getUTCMonth());
  };

  const handlePick = (dateStr: string) => {
    if (onSelectDate) {
      onSelectDate(dateStr);
    } else {
      router.push(`/search?tab=date&date=${encodeURIComponent(dateStr)}`);
    }
  };

  const latestAvailable = availableDates[0];
  const yesterdayStr = useMemo(() => {
    const d = new Date(Date.now() - 24 * 60 * 60 * 1000);
    return d.toISOString().slice(0, 10);
  }, []);

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2 font-black text-sm text-[#0f172a]">
          <Calendar size={16} className="text-[#f59e0b]" />
          <span>{MONTH_NAMES[viewMonth]} {viewYear}</span>
        </div>

        <div className="flex items-center gap-1.5">
          {availableSet.has(yesterdayStr) && (
            <button
              type="button"
              onClick={() => handlePick(yesterdayStr)}
              className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-[11px] font-black cursor-pointer"
            >
              Yesterday
            </button>
          )}
          {latestAvailable && (
            <button
              type="button"
              onClick={() => handlePick(latestAvailable)}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-black cursor-pointer"
            >
              Latest
            </button>
          )}
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-black uppercase text-slate-400">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
          <div key={d} className="py-1">{d}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1.5 text-center">
        {Array.from({ length: firstWeekday }).map((_, i) => (
          <div key={`pad-${i}`} className="h-9" />
        ))}
        {Array.from({ length: daysInMonth }).map((_, idx) => {
          const day = idx + 1;
          const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          const hasDraws = availableSet.has(dateStr);
          const isSelected = selectedDate === dateStr;
          return (
            <button
              key={dateStr}
              type="button"
              disabled={!hasDraws}
              onClick={() => hasDraws && handlePick(dateStr)}
              className={`h-9 rounded-xl text-xs font-black transition-all flex items-center justify-center ${
                isSelected
                  ? 'bg-[#0f172a] text-[#f59e0b] ring-2 ring-amber-400 shadow-sm cursor-pointer'
                  : hasDraws
                  ? 'bg-emerald-50 hover:bg-amber-400 text-slate-900 border border-emerald-200 cursor-pointer'
                  : 'text-slate-300 cursor-not-allowed'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>
      <p className="text-[11px] text-slate-400 text-center font-medium">
        Highlighted green dates contain verified archived draws.
      </p>
    </div>
  );
}
