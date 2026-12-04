'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentKey = `${pathname}?${searchParams?.toString() || ''}`;

  const [visible, setVisible] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [progress, setProgress] = useState(0);

  const navigatingRef = useRef(false);
  const rampTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const badgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (rampTimerRef.current) {
      clearInterval(rampTimerRef.current);
      rampTimerRef.current = null;
    }
    if (badgeTimerRef.current) {
      clearTimeout(badgeTimerRef.current);
      badgeTimerRef.current = null;
    }
    if (safetyTimerRef.current) {
      clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const finishNavigation = useCallback(() => {
    if (!navigatingRef.current) return;
    navigatingRef.current = false;
    clearTimers();
    setShowBadge(false);
    setProgress(100);
    hideTimerRef.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
  }, [clearTimers]);

  const startNavigation = useCallback(() => {
    clearTimers();
    navigatingRef.current = true;
    setVisible(true);
    setShowBadge(false);
    setProgress(20);

    rampTimerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return Math.min(90, prev + Math.max(2, (90 - prev) * 0.18));
      });
    }, 180);

    // Avoid distracting flicker on ultra-fast cached clicks; show pill only when load takes >160ms
    badgeTimerRef.current = setTimeout(() => {
      if (navigatingRef.current) {
        setShowBadge(true);
      }
    }, 160);

    // Prevent permanently stuck UI if a navigation fails or is cancelled
    safetyTimerRef.current = setTimeout(() => {
      finishNavigation();
    }, 12000);
  }, [clearTimers, finishNavigation]);

  useEffect(() => {
    finishNavigation();
  }, [currentKey, finishNavigation]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href');
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:') ||
        anchor.hasAttribute('download')
      ) {
        return;
      }

      const targetAttr = anchor.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      try {
        const nextUrl = new URL(anchor.href, window.location.href);
        const nowUrl = new URL(window.location.href);
        if (nextUrl.origin !== nowUrl.origin) return;
        if (nextUrl.pathname === nowUrl.pathname && nextUrl.search === nowUrl.search) return;

        startNavigation();
      } catch {
        // Ignore invalid URLs
      }
    };

    const handlePopState = () => {
      startNavigation();
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', handlePopState);
    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', handlePopState);
      clearTimers();
    };
  }, [startNavigation, clearTimers]);

  if (!visible) return null;

  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-0 z-[9999]">
      {/* Slim zero-CLS top progress bar */}
      <div className="h-[3px] w-full bg-transparent">
        <div
          className="h-full bg-gradient-to-r from-[#f59e0b] via-amber-400 to-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.85)] transition-[width,opacity] duration-200 ease-out"
          style={{
            width: `${progress}%`,
            opacity: progress >= 100 ? 0 : 1,
          }}
        />
      </div>

      {/* Subtle status pill shown only when page load takes >160ms */}
      {showBadge && (
        <div className="mt-3 flex justify-center px-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#0f172a]/95 px-3.5 py-1.5 text-xs font-bold text-white shadow-xl ring-1 ring-[#f59e0b]/40 backdrop-blur-sm">
            <Loader2 size={14} className="animate-spin text-[#f59e0b]" />
            <span>Loading page...</span>
          </div>
        </div>
      )}
    </div>
  );
}

export default function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
