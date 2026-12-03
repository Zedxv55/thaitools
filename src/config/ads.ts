import { getConsentStatus } from '../utils/storage';

export interface AdsConfig {
  enabled: boolean;
  publisherId: string;
  slots: {
    top: string;
    bottom: string;
    sidebar: string;
  };
}

export const ADS_CONFIG: AdsConfig = {
  enabled: import.meta.env.VITE_ADSENSE_ENABLED === 'true',
  publisherId: (import.meta.env.VITE_ADSENSE_PUB_ID || '').trim(),
  slots: {
    top: (import.meta.env.VITE_ADSENSE_SLOT_TOP || '').trim(),
    bottom: (import.meta.env.VITE_ADSENSE_SLOT_BOTTOM || '').trim(),
    sidebar: (import.meta.env.VITE_ADSENSE_SLOT_SIDEBAR || '').trim(),
  },
};

let adSenseLoaded = false;

export function isAdSenseConfigured(): boolean {
  return Boolean(ADS_CONFIG.enabled && ADS_CONFIG.publisherId.startsWith('ca-pub-'));
}

export function loadAdSenseScriptOnce(): void {
  if (typeof document === 'undefined' || adSenseLoaded) return;
  if (!isAdSenseConfigured()) return;
  if (getConsentStatus() !== 'accepted') return;

  const existing = document.querySelector<HTMLScriptElement>('script[data-adsense-script="true"]');
  if (existing) {
    adSenseLoaded = true;
    return;
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    ADS_CONFIG.publisherId,
  )}`;
  script.crossOrigin = 'anonymous';
  script.setAttribute('data-adsense-script', 'true');
  document.head.appendChild(script);
  adSenseLoaded = true;
}
