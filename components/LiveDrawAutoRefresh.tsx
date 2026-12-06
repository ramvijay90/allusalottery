'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, Radio } from 'lucide-react';
import { getLiveDrawWindowStatus } from '@/lib/drawScheduleUtils';

interface LiveDrawAutoRefreshProps {
  label?: string;
}

export default function LiveDrawAutoRefresh({ label }: LiveDrawAutoRefreshProps) {
  const router = useRouter();
  const [windowInfo, setWindowInfo] = useState<{ active: boolean; windowName: string }>({
    active: false,
    windowName: 'Automated 10-Min Global Sync Active',
  });
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [manualSpin, setManualSpin] = useState(false);

  useEffect(() => {
    const status = getLiveDrawWindowStatus(new Date());
    setWindowInfo(status);
    if (status.active) {
      setAutoEnabled(true);
    }
  }, []);

  useEffect(() => {
    if (!autoEnabled) return;
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        router.refresh();
      }
    }, 45000);
    return () => clearInterval(id);
  }, [autoEnabled, router]);

  const handleManualRefresh = () => {
    setManualSpin(true);
    router.refresh();
    setTimeout(() => setManualSpin(false), 700);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2 bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-700">
      <span className="inline-flex items-center gap-1.5">
        <Radio size={14} className={autoEnabled ? 'text-red-600 animate-pulse' : 'text-emerald-600'} />
        <span>{label || (autoEnabled ? windowInfo.windowName : 'Live Feed Sync Ready')}</span>
      </span>

      <button
        type="button"
        onClick={() => setAutoEnabled((v) => !v)}
        className={`px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer ${
          autoEnabled ? 'bg-red-600 text-white' : 'bg-white border border-slate-300 text-slate-700 hover:bg-slate-200'
        }`}
      >
        {autoEnabled ? 'Auto 45s ON' : 'Enable Auto'}
      </button>

      <button
        type="button"
        onClick={handleManualRefresh}
        aria-label="Refresh latest numbers now"
        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#0f172a] text-[#f59e0b] text-[10px] font-black uppercase tracking-wider hover:bg-slate-800 cursor-pointer"
      >
        <RefreshCw size={11} className={manualSpin ? 'animate-spin' : ''} />
        <span>Refresh</span>
      </button>
    </div>
  );
}
