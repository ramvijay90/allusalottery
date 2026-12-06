'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function MobileMenu() {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
    // Prevent scrolling when menu is open
    if (!isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
  };

  const closeMenu = () => {
    setIsOpen(false);
    document.body.style.overflow = 'auto';
  };

  return (
    <div className="flex md:hidden items-center" suppressHydrationWarning>
      <button 
        onClick={toggleMenu}
        className="text-[#0f172a] p-2 hover:bg-slate-100 rounded-lg transition-colors focus:outline-none relative z-50"
        aria-label="Toggle Menu"
      >
        {isOpen ? (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
        )}
      </button>

      {/* Mobile Overlay Menu */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-white pt-24 px-6 flex flex-col h-screen overflow-y-auto">
          <nav className="flex flex-col gap-6 text-xl font-black text-[#0f172a] uppercase tracking-wide mt-4">
            <Link href="/live-results" onClick={closeMenu} className="hover:text-red-600 text-red-600 transition-colors border-b border-slate-100 pb-4 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse"></span>
              Live Results
            </Link>
            <Link href="/yesterday-results" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Yesterday&apos;s Results
            </Link>
            <Link href="/calculator" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Tax Calculator
            </Link>
            <Link href="/?country=US#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              USA States
            </Link>
            <Link href="/?country=Canada#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Canada Provinces
            </Link>
            <Link href="/?country=Australia#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Australia States
            </Link>
            <Link href="/?country=Europe#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              UK & Europe Lotteries
            </Link>
            <Link href="/?country=New Zealand#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              New Zealand Lotteries
            </Link>
            <Link href="/?country=Africa#states" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Africa (SA &amp; Nigeria)
            </Link>
            <Link href="/lucky-number-generator" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Lucky Number
            </Link>
            <Link href="/schedule" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Draw Schedule
            </Link>
            <Link href="/search" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              Search Schemes
            </Link>
            <Link href="/about" onClick={closeMenu} className="hover:text-[#f59e0b] transition-colors border-b border-slate-100 pb-4">
              About
            </Link>

            <Link href="/#states" onClick={closeMenu} className="mt-8 bg-[#0f172a] hover:bg-slate-800 text-white px-6 py-4 rounded-xl text-center font-black shadow-lg shadow-slate-900/20 active:scale-95 transition-all text-sm">
              CHECK LATEST RESULTS
            </Link>
          </nav>
        </div>
      )}
    </div>
  );
}
