import React from 'react';

export default function Loading() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 py-24">
      <div className="relative">
        <div className="w-16 h-16 rounded-full border-4 border-slate-200 border-t-[#f59e0b] animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 bg-[#0f172a] rounded-lg flex items-center justify-center text-[#f59e0b] font-black text-sm shadow-lg">
            L
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center">
        <span className="text-[10px] font-black text-[#0f172a] uppercase tracking-[0.4em]">
          Loading
        </span>
      </div>
    </div>
  );
}
