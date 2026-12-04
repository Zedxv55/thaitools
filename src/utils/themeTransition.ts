export interface ThemeToggleOrigin {
  x: number;
  y: number;
}

export type ResolvedTheme = 'light' | 'dark';

export const THEME_META_COLORS: Record<ResolvedTheme, string> = {
  light: '#0d9488',
  dark: '#020617',
};

export function getNextTheme(current: ResolvedTheme): ResolvedTheme {
  return current === 'dark' ? 'light' : 'dark';
}

export function getThemeColorMetaContent(theme: ResolvedTheme): string {
  return THEME_META_COLORS[theme];
}

/**
 * Compute distance from toggle origin (x, y) to the farthest viewport corner
 * so a circular clip-path reveals/collapses the entire viewport cleanly.
 */
export function calculateMaxCircleRadius(
  originX: number,
  originY: number,
  viewportWidth: number,
  viewportHeight: number,
): number {
  const safeW = Math.max(0, viewportWidth);
  const safeH = Math.max(0, viewportHeight);
  const clampedX = Math.min(Math.max(originX, 0), safeW);
  const clampedY = Math.min(Math.max(originY, 0), safeH);

  const dx = Math.max(clampedX, safeW - clampedX);
  const dy = Math.max(clampedY, safeH - clampedY);
  return Math.hypot(dx, dy);
}

export function resolveFallbackOrigin(): ThemeToggleOrigin {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return { x: 0, y: 0 };
  }
  const switchEl = document.querySelector('[data-testid="theme-switch"]');
  if (switchEl) {
    const rect = switchEl.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
  }
  return {
    x: Math.max(0, window.innerWidth - 56),
    y: 28,
  };
}
