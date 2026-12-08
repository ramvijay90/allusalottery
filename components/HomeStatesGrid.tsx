'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { shouldIndexStateHub } from '@/lib/seoIndexing';

interface StateItem {
  _id: string;
  slug: string;
  name: string;
  country?: string;
}

interface HomeStatesGridProps {
  states: StateItem[];
  abbreviations: Record<string, string>;
}

const REGION_FILTERS = [
  { id: '', label: 'All Regions' },
  { id: 'US', label: 'USA' },
  { id: 'Canada', label: 'Canada' },
  { id: 'Australia', label: 'Australia' },
  { id: 'Europe', label: 'UK & Europe' },
  { id: 'New Zealand', label: 'New Zealand' },
  { id: 'Africa', label: 'Africa' },
];

function normalizeCountryFilter(raw: string | null): string {
  if (!raw) return '';
  const norm = raw.toLowerCase().trim();
  if (norm === 'us' || norm === 'usa') return 'US';
  if (norm === 'canada') return 'Canada';
  if (norm === 'australia') return 'Australia';
  if (norm === 'europe' || norm === 'uk') return 'Europe';
  if (norm === 'newzealand' || norm === 'new zealand' || norm === 'nz') return 'New Zealand';
  if (norm === 'africa' || norm === 'southafrica' || norm === 'south africa' || norm === 'za' || norm === 'nigeria' || norm === 'ng') {
    return 'Africa';
  }
  return raw.trim();
}

function CountryParamSync({ onSync }: { onSync: (val: string) => void }) {
  const searchParams = useSearchParams();
  const countryParam = searchParams.get('country');

  useEffect(() => {
    const syncFromUrl = (rawHash?: string) => {
      if (countryParam) {
        onSync(normalizeCountryFilter(countryParam));
        return;
      }
      const hash = rawHash ?? (typeof window !== 'undefined' ? window.location.hash : '');
      if (hash && hash.toLowerCase().startsWith('#country-')) {
        const extracted = decodeURIComponent(hash.slice('#country-'.length));
        onSync(normalizeCountryFilter(extracted));
        const el = document.getElementById('states');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    syncFromUrl();

    const onHashChange = () => syncFromUrl();
    const onCountryClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href*="#country-"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hashIdx = anchor.href.indexOf('#country-');
      if (hashIdx >= 0) {
        syncFromUrl(anchor.href.slice(hashIdx));
      }
    };

    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onCountryClick);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onCountryClick);
    };
  }, [countryParam, onSync]);

  return null;
}

export default function HomeStatesGrid({ states, abbreviations }: HomeStatesGridProps) {
  const [activeCountry, setActiveCountry] = useState('');

  const visibleStates = activeCountry
    ? states.filter((s) => (s.country || 'US').toLowerCase() === activeCountry.toLowerCase())
    : states;

  return (
    <section id="states">
      <Suspense fallback={null}>
        <CountryParamSync onSync={setActiveCountry} />
      </Suspense>

      <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4">
        <h2 className="text-3xl font-black text-[#0f172a] tracking-tight flex items-center gap-3">
          <span className="w-1.5 h-8 bg-[#f59e0b] rounded-full block"></span>
          {activeCountry ? `${activeCountry} Results` : 'Browse by State & Region'}
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {REGION_FILTERS.map((f) => {
            const isSelected = activeCountry === f.id;
            return (
              <button
                key={f.label}
                type="button"
                onClick={() => setActiveCountry(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors ${
                  isSelected
                    ? 'bg-[#0f172a] text-[#f59e0b]'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>
      </div>

      {visibleStates.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
          <h3 className="font-bold text-xl mb-2">Initialize Database</h3>
          <p className="text-sm">Run the scraper to see state results here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {visibleStates.map((state) => {
            const abbr = abbreviations[state.slug] || state.slug.substring(0, 2).toUpperCase();
            return (
              <Link
                href={`/results/${state.slug}`}
                rel={shouldIndexStateHub(state.slug) ? undefined : 'nofollow'}
                key={state._id}
                prefetch={false}
                className="group bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-xl hover:border-[#f59e0b]/30 transition-all flex items-center justify-between gap-3"
              >
                <span className="w-11 h-11 rounded-xl bg-slate-50 text-[#0f172a] flex items-center justify-center font-black text-xs group-hover:bg-[#0f172a] group-hover:text-[#f59e0b] transition-colors shrink-0">
                  {abbr}
                </span>
                <span className="font-bold text-slate-700 group-hover:text-[#0f172a] flex-1 truncate">
                  {state.name}
                </span>
                <span aria-hidden="true" className="text-slate-300 group-hover:text-[#f59e0b] font-black transition-transform group-hover:translate-x-0.5">
                  &rarr;
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
