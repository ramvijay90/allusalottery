'use client';

import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';

function getWindowKey(): string {
  const query = window.location.search.replace(/^\?/, '');
  return `${window.location.pathname}?${query}`;
}

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentKey = `${pathname}?${searchParams?.toString() || ''}`;

  const [visible, setVisible] = useState(false);
  const [showBadge, setShowBadge] = useState(false);
  const [progress, setProgress] = useState(0);

  const currentKeyRef = useRef(currentKey);
  const navigatingRef = useRef(false);
  const popRafRef = useRef<number | null>(null);
  const rampTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const badgeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = useCallback(() => {
    if (popRafRef.current !== null) {
      cancelAnimationFrame(popRafRef.current);
      popRafRef.current = null;
    }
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
    clearTimers();
    if (!navigatingRef.current) return;
    navigatingRef.current = false;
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

    // Avoid distracting flicker on fast cached transitions; show pill only when load takes >160ms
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
    currentKeyRef.current = currentKey;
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
      const targetKey = getWindowKey();
      // Skip hash-only back navigation or routes Next.js already resolved synchronously
      if (targetKey === currentKeyRef.current) {
        finishNavigation();
        return;
      }

      if (popRafRef.current !== null) {
        cancelAnimationFrame(popRafRef.current);
      }

      // Wait one animation frame (~16ms): if Router Cache restores the page instantly, skip showing a stale bar
      popRafRef.current = requestAnimationFrame(() => {
        popRafRef.current = null;
        if (currentKeyRef.current !== targetKey) {
          startNavigation();
        }
      });
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', handlePopState);
    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', handlePopState);
      clearTimers();
    };
  }, [startNavigation, finishNavigation, clearTimers]);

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
