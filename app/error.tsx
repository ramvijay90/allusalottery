'use client';

import Link from 'next/link';
import { RefreshCw, ArrowRight, AlertTriangle } from 'lucide-react';

export default function GlobalRouteError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[65vh] bg-[#f8fafc] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-sm space-y-5">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertTriangle size={24} />
        </div>

        <h1 className="text-2xl sm:text-3xl font-black text-[#0f172a]">
          Unable to Load Draw Feed Right Now
        </h1>

        <p className="text-sm text-slate-600 leading-relaxed">
          A temporary connection hiccup interrupted loading this lottery page. Click retry below or switch directly to
          Live Results.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0f172a] text-[#f59e0b] text-xs font-black cursor-pointer hover:bg-slate-800"
          >
            <RefreshCw size={14} />
            <span>Try Again</span>
          </button>

          <Link
            href="/live-results"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-100 text-[#0f172a] text-xs font-black hover:bg-slate-200"
          >
            <span>Open Live Results</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
}
