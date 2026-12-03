import { useEffect, useState } from 'react';
import { ADS_CONFIG, isAdSenseConfigured } from '../../config/ads';

interface AdSlotProps {
  position: 'top' | 'bottom' | 'sidebar';
  className?: string;
}

export function AdSlot({ position, className = '' }: AdSlotProps) {
  const [pushed, setPushed] = useState(false);
  const configured = isAdSenseConfigured();
  const slotId = ADS_CONFIG.slots[position];

  useEffect(() => {
    if (!configured || !slotId || pushed) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      w.adsbygoogle = w.adsbygoogle || [];
      w.adsbygoogle.push({});
      setPushed(true);
    } catch {
      // Ignore if blocked by adblocker
    }
  }, [configured, slotId, pushed]);

  // If AdSense is not configured: show dev-only box in dev, render nothing in production
  if (!configured || !slotId) {
    if (!import.meta.env.DEV) {
      return null;
    }
    const minH = position === 'sidebar' ? 'min-h-[260px]' : 'min-h-[100px]';
    return (
      <aside
        aria-label="พื้นที่โฆษณา"
        className={`my-6 flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-100/50 dark:bg-slate-900/40 px-4 py-3 text-center ${minH} ${className}`}
      >
        <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
          โฆษณา (Dev Preview · {position})
        </span>
      </aside>
    );
  }

  const minHeightClass = position === 'sidebar' ? 'min-h-[260px]' : 'min-h-[100px]';

  return (
    <aside aria-label="โฆษณา" className={`my-6 ${minHeightClass} ${className}`}>
      <p className="mb-1.5 text-center text-[11px] text-slate-400 dark:text-slate-500">โฆษณา</p>
      <div className={`flex items-center justify-center overflow-hidden rounded-lg ${minHeightClass}`}>
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block' }}
          data-ad-client={ADS_CONFIG.publisherId}
          data-ad-slot={slotId}
          data-ad-format={position === 'sidebar' ? 'vertical' : 'auto'}
          data-full-width-responsive="true"
        />
      </div>
    </aside>
  );
}
