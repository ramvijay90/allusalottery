'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { isBlocked, setupAICPListener } from '@/lib/aicp';

interface AdUnitProps {
  slotId: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'autorelaxed';
  layoutKey?: string;
  className?: string;
}

function AdSlotInner({
  slotId,
  format = 'auto',
  layoutKey,
  className = '',
}: AdUnitProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const adRef = useRef<HTMLModElement>(null);
  const isPushedRef = useRef(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    setBlocked(isBlocked());
    const cleanup = setupAICPListener();

    const handleStorageChange = () => {
      setBlocked(isBlocked());
    };
    window.addEventListener('storage', handleStorageChange);

    return () => {
      cleanup();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  useEffect(() => {
    if (blocked || isPushedRef.current) return;
    const container = containerRef.current;
    if (!container) return;

    const pushAd = () => {
      if (isPushedRef.current || !containerRef.current || !adRef.current) return;
      // Skip hidden containers (e.g., hidden xl:block sidebars on <1280px screens)
      if (containerRef.current.offsetWidth === 0) return;

      try {
        if (!adRef.current.hasAttribute('data-adsbygoogle-status')) {
          // @ts-ignore
          (window.adsbygoogle = window.adsbygoogle || []).push({});
          isPushedRef.current = true;
        }
      } catch (err) {
        console.error('AdSense Error:', err);
      }
    };

    let io: IntersectionObserver | null = null;
    let isVisible = !('IntersectionObserver' in window);

    const tryTrigger = () => {
      if (!isVisible) return;
      if ((window as any).__adsenseInjected) {
        pushAd();
      }
    };

    const handleReady = () => {
      tryTrigger();
    };
    window.addEventListener('adsense-ready', handleReady);

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            isVisible = true;
            tryTrigger();
            io?.disconnect();
          }
        },
        { rootMargin: '400px' }
      );
      io.observe(container);
    } else {
      tryTrigger();
    }

    // MutationObserver hides unfilled ads via visibility without shifting document layout
    let mutationObserver: MutationObserver | null = null;
    if (adRef.current && 'MutationObserver' in window) {
      mutationObserver = new MutationObserver(() => {
        if (adRef.current?.getAttribute('data-ad-status') === 'unfilled' && containerRef.current) {
          containerRef.current.style.visibility = 'hidden';
        }
      });
      mutationObserver.observe(adRef.current, {
        attributes: true,
        attributeFilter: ['data-ad-status'],
      });
    }

    return () => {
      io?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('adsense-ready', handleReady);
    };
  }, [blocked]);

  if (blocked) {
    return null;
  }

  // Strictly lock height to prevent AdSense expansion from shifting footer or surrounding sections
  const fixedHeightClass =
    format === 'autorelaxed'
      ? 'h-[280px]'
      : format === 'fluid'
      ? 'h-[140px]'
      : 'h-[250px]';

  return (
    <div
      ref={containerRef}
      className={`ad-container my-6 w-full text-center overflow-hidden flex flex-col items-center justify-center rounded-2xl bg-slate-50/50 border border-slate-100/60 p-2 ${fixedHeightClass} ${className}`}
      style={{ contain: 'layout size paint' }}
    >
      <span className="text-[10px] text-slate-400 block mb-1 uppercase tracking-wider font-semibold">
        Advertisement
      </span>
      <ins
        ref={adRef}
        className="adsbygoogle w-full"
        style={{ display: 'block', width: '100%' }}
        data-ad-client="ca-pub-8960486737984002"
        data-ad-slot={slotId}
        data-ad-format={format}
        {...(layoutKey ? { 'data-ad-layout-key': layoutKey } : {})}
        data-full-width-responsive="true"
      />
    </div>
  );
}

/**
 * Keys each ad slot by pathname so Next.js client-side route navigation mounts a fresh
 * <ins> unit and requests a new ad impression on every page view cleanly.
 */
export default function AdUnit(props: AdUnitProps) {
  const pathname = usePathname() || '/';
  return <AdSlotInner key={`${pathname}-${props.slotId}`} {...props} />;
}
