import Link from 'next/link';
import { ArrowRight, Search, Zap, Calendar, Calculator } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-[#f8fafc] flex items-center justify-center px-4 py-16">
      <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 text-center shadow-sm space-y-6">
        <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-amber-100 text-amber-800 text-xs font-black uppercase tracking-widest">
          404 • Draw Page Not Found
        </div>

        <h1 className="text-3xl sm:text-4xl font-black text-[#0f172a] tracking-tight">
          We Couldn&apos;t Find That Lottery Page
        </h1>

        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
          The lottery game, state slug, or archive URL may have moved or been updated. Explore today&apos;s verified draws
          or search any game below.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-left">
          <Link
            href="/live-results"
            className="flex items-center justify-between p-4 rounded-2xl bg-[#0f172a] text-white font-black text-sm hover:bg-slate-800 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Zap size={16} className="text-[#f59e0b]" />
              Live Results Today
            </span>
            <ArrowRight size={15} className="text-[#f59e0b]" />
          </Link>

          <Link
            href="/yesterday-results"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 text-[#0f172a] font-black text-sm hover:bg-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Calendar size={16} className="text-[#f59e0b]" />
              Yesterday&apos;s Draws
            </span>
            <ArrowRight size={15} />
          </Link>

          <Link
            href="/search"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 text-[#0f172a] font-black text-sm hover:bg-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Search size={16} className="text-[#f59e0b]" />
              Number Checker
            </span>
            <ArrowRight size={15} />
          </Link>

          <Link
            href="/calculator"
            className="flex items-center justify-between p-4 rounded-2xl bg-slate-100 text-[#0f172a] font-black text-sm hover:bg-slate-200 transition-colors"
          >
            <span className="flex items-center gap-2">
              <Calculator size={16} className="text-[#f59e0b]" />
              Tax Calculator
            </span>
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="pt-2">
          <Link href="/" className="text-xs font-black uppercase tracking-widest text-slate-500 hover:text-[#0f172a]">
            &larr; Return to AllUSALottery Homepage
          </Link>
        </div>
      </div>
    </div>
  );
}
