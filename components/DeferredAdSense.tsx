'use client';

import { useEffect } from 'react';

const ADSENSE_SRC =
  'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8960486737984002';
const GA_MEASUREMENT_ID = 'G-953NDL57RB';
const GA_SRC = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;

interface ThirdPartyWindow extends Window {
  __adsenseInjected?: boolean;
  __gaInjected?: boolean;
  dataLayer?: unknown[];
  gtag?: (...args: unknown[]) => void;
}

function injectAdSense(win: ThirdPartyWindow) {
  if (win.__adsenseInjected) return;
  win.__adsenseInjected = true;

  if (document.querySelector('script[src^="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
    window.dispatchEvent(new Event('adsense-ready'));
    return;
  }

  const script = document.createElement('script');
  script.src = ADSENSE_SRC;
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.onload = () => {
    window.dispatchEvent(new Event('adsense-ready'));
  };
  document.head.appendChild(script);
}

function injectGoogleAnalytics(win: ThirdPartyWindow) {
  if (win.__gaInjected) return;
  win.__gaInjected = true;

  if (document.querySelector('script[src^="https://www.googletagmanager.com/gtag/js"]')) {
    return;
  }

  win.dataLayer = win.dataLayer || [];
  if (typeof win.gtag !== 'function') {
    win.gtag = function gtag() {
      // GA4 expects the native Arguments object pushed into dataLayer.
      // eslint-disable-next-line prefer-rest-params
      win.dataLayer!.push(arguments);
    };
  }
  win.gtag('js', new Date());
  win.gtag('config', GA_MEASUREMENT_ID);

  const gaScript = document.createElement('script');
  gaScript.src = GA_SRC;
  gaScript.async = true;
  document.head.appendChild(gaScript);
}

/**
 * Defers AdSense and Google Analytics execution until first user interaction (scroll/tap/move/key)
 * or idle fallback after page load so initial TBT stays low without sacrificing ad views or analytics.
 */
export default function DeferredAdSense() {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const win = window as ThirdPartyWindow;
    if (win.__adsenseInjected && win.__gaInjected) return;

    let timer: ReturnType<typeof setTimeout> | null = null;
    const events: (keyof WindowEventMap)[] = ['scroll', 'pointerdown', 'touchstart', 'mousemove', 'keydown'];

    const inject = () => {
      events.forEach((ev) => window.removeEventListener(ev, inject));
      if (timer) clearTimeout(timer);

      injectAdSense(win);
      injectGoogleAnalytics(win);
    };

    events.forEach((ev) => window.addEventListener(ev, inject, { once: true, passive: true }));
    timer = setTimeout(inject, 1500);

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, inject));
      if (timer) clearTimeout(timer);
    };
  }, []);

  return null;
}
