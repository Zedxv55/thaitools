const KEYS = {
  THEME: 'thaitools_theme',
  CONSENT: 'thaitools_consent',
  FAVORITES: 'thaitools_favorites',
  RECENTS: 'thaitools_recents',
} as const;

export type ThemePreference = 'system' | 'light' | 'dark';
export type ConsentStatus = 'unset' | 'accepted' | 'rejected';

export function getThemePreference(): ThemePreference {
  try {
    const val = localStorage.getItem(KEYS.THEME);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {}
  return 'system';
}

export function saveThemePreference(theme: ThemePreference): void {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {}
}

export function getConsentStatus(): ConsentStatus {
  try {
    const val = localStorage.getItem(KEYS.CONSENT);
    if (val === 'accepted' || val === 'rejected') return val;
  } catch {}
  return 'unset';
}

export function saveConsentStatus(status: 'accepted' | 'rejected'): void {
  try {
    localStorage.setItem(KEYS.CONSENT, status);
  } catch {}
}

export function getFavoriteSlugs(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.FAVORITES);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteSlug(slug: string): string[] {
  const current = getFavoriteSlugs();
  const next = current.includes(slug) ? current.filter((s) => s !== slug) : [slug, ...current];
  try {
    localStorage.setItem(KEYS.FAVORITES, JSON.stringify(next));
  } catch {}
  return next;
}

export function getRecentSlugs(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.RECENTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function recordRecentSlug(slug: string): string[] {
  const current = getRecentSlugs().filter((s) => s !== slug);
  const next = [slug, ...current].slice(0, 8);
  try {
    localStorage.setItem(KEYS.RECENTS, JSON.stringify(next));
  } catch {}
  return next;
}
