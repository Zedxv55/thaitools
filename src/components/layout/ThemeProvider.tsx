import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { getThemePreference, saveThemePreference, type ThemePreference } from '../../utils/storage';
import {
  calculateMaxCircleRadius,
  getNextTheme,
  getThemeColorMetaContent,
  resolveFallbackOrigin,
  type ResolvedTheme,
  type ThemeToggleOrigin,
} from '../../utils/themeTransition';

export type { ThemeToggleOrigin } from '../../utils/themeTransition';

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => ViewTransitionLike;
};

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  toggleTheme: (origin?: ThemeToggleOrigin) => void;
  setTheme: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function resolveTheme(pref: ThemePreference): ResolvedTheme {
  if (pref === 'light' || pref === 'dark') return pref;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

function syncDomTheme(resolved: ResolvedTheme): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', resolved === 'dark');
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', getThemeColorMetaContent(resolved));
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [preference, setPreference] = useState<ThemePreference>(() => getThemePreference());
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme(getThemePreference()),
  );
  const isTransitioningRef = useRef(false);
  const crossfadeTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);

  const applyTheme = useCallback((pref: ThemePreference) => {
    const resolved = resolveTheme(pref);
    setResolvedTheme(resolved);
    syncDomTheme(resolved);
  }, []);

  useEffect(() => {
    applyTheme(preference);

    if (preference === 'system' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyTheme('system');
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
  }, [preference, applyTheme]);

  useEffect(() => {
    return () => {
      if (crossfadeTimerRef.current !== null) window.clearTimeout(crossfadeTimerRef.current);
      if (safetyTimerRef.current !== null) window.clearTimeout(safetyTimerRef.current);
    };
  }, []);

  const setTheme = useCallback((pref: ThemePreference) => {
    setPreference(pref);
    saveThemePreference(pref);
  }, []);

  const toggleTheme = useCallback(
    (origin?: ThemeToggleOrigin) => {
      if (typeof document === 'undefined' || typeof window === 'undefined') return;
      if (isTransitioningRef.current) return;

      const next = getNextTheme(resolvedTheme);
      const prefersReduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const doc = document as DocumentWithViewTransition;

      // Fallback: no View Transitions API or user prefers reduced motion
      if (typeof doc.startViewTransition !== 'function' || prefersReduced) {
        if (!prefersReduced) {
          document.documentElement.classList.add('theme-crossfade');
          if (crossfadeTimerRef.current !== null) {
            window.clearTimeout(crossfadeTimerRef.current);
          }
          crossfadeTimerRef.current = window.setTimeout(() => {
            document.documentElement.classList.remove('theme-crossfade');
            crossfadeTimerRef.current = null;
          }, 150);
        }
        setPreference(next);
        saveThemePreference(next);
        setResolvedTheme(next);
        syncDomTheme(next);
        return;
      }

      const resolvedOrigin = origin ?? resolveFallbackOrigin();
      const endRadius = calculateMaxCircleRadius(
        resolvedOrigin.x,
        resolvedOrigin.y,
        window.innerWidth,
        window.innerHeight,
      );

      isTransitioningRef.current = true;
      document.documentElement.dataset.themeTransition = next === 'light' ? 'to-light' : 'to-dark';

      if (safetyTimerRef.current !== null) {
        window.clearTimeout(safetyTimerRef.current);
      }
      safetyTimerRef.current = window.setTimeout(() => {
        isTransitioningRef.current = false;
        delete document.documentElement.dataset.themeTransition;
        safetyTimerRef.current = null;
      }, 900);

      let transition: ViewTransitionLike;
      try {
        transition = doc.startViewTransition(() => {
          flushSync(() => {
            setPreference(next);
            saveThemePreference(next);
            setResolvedTheme(next);
          });
          syncDomTheme(next);
        });
      } catch {
        isTransitioningRef.current = false;
        delete document.documentElement.dataset.themeTransition;
        setPreference(next);
        saveThemePreference(next);
        setResolvedTheme(next);
        syncDomTheme(next);
        return;
      }

      const fromZero = `circle(0px at ${resolvedOrigin.x}px ${resolvedOrigin.y}px)`;
      const toFull = `circle(${endRadius}px at ${resolvedOrigin.x}px ${resolvedOrigin.y}px)`;

      transition.ready
        .then(() => {
          const isOpeningLight = next === 'light';
          const anim = document.documentElement.animate(
            {
              clipPath: isOpeningLight ? [fromZero, toFull] : [toFull, fromZero],
            },
            {
              duration: 620,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              fill: 'both',
              pseudoElement: isOpeningLight
                ? '::view-transition-new(root)'
                : '::view-transition-old(root)',
            },
          );
          anim.finished
            .finally(() => {
              delete document.documentElement.dataset.themeTransition;
            })
            .catch(() => {});
        })
        .catch(() => {});

      transition.finished
        .finally(() => {
          if (safetyTimerRef.current !== null) {
            window.clearTimeout(safetyTimerRef.current);
            safetyTimerRef.current = null;
          }
          isTransitioningRef.current = false;
          delete document.documentElement.dataset.themeTransition;
        })
        .catch(() => {});
    },
    [resolvedTheme],
  );

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      preference: 'system',
      resolvedTheme: 'light',
      toggleTheme: () => {},
      setTheme: () => {},
    };
  }
  return ctx;
}
