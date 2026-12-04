import type React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeSwitchProps {
  testId?: string;
}

export function ThemeSwitch({ testId = 'theme-switch' }: ThemeSwitchProps) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  const handleActivate = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label="โหมดสว่าง"
      data-testid={testId}
      title={isLight ? 'กำลังใช้โหมดสว่าง (คลิกเพื่อสลับเป็นโหมดมืด)' : 'กำลังใช้โหมดมืด (คลิกเพื่อสลับเป็นโหมดสว่าง)'}
      onClick={handleActivate}
      className="group relative inline-flex h-11 min-w-[56px] items-center justify-center rounded-full shrink-0 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500"
    >
      {/* Visual Pill Track: 56px × 30px */}
      <span
        aria-hidden="true"
        className={`relative flex h-[30px] w-[56px] items-center rounded-full p-[3px] border shadow-inner overflow-hidden transition-all duration-500 ${
          isLight
            ? 'bg-gradient-to-r from-sky-300 via-sky-200 to-amber-200 border-sky-300/90'
            : 'bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-800 border-slate-700'
        }`}
      >
        {/* Daylight clouds (visible in light mode on left side) */}
        <span
          className={`pointer-events-none absolute left-2 top-1.5 h-1.5 w-3.5 rounded-full bg-white/85 blur-[0.3px] transition-all duration-500 ${
            isLight ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-1 scale-75'
          }`}
        />
        <span
          className={`pointer-events-none absolute left-3.5 bottom-1.5 h-1.5 w-2.5 rounded-full bg-white/75 transition-all duration-500 ${
            isLight ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-1 scale-75'
          }`}
        />

        {/* Night stars (visible in dark mode on right side) */}
        <span
          className={`pointer-events-none absolute right-2.5 top-2 h-1 w-1 rounded-full bg-amber-200 transition-all duration-500 ${
            isLight ? 'opacity-0 scale-0' : 'opacity-95 scale-100'
          }`}
        />
        <span
          className={`pointer-events-none absolute right-5 top-3.5 h-[3px] w-[3px] rounded-full bg-sky-200/90 transition-all duration-500 ${
            isLight ? 'opacity-0 scale-0' : 'opacity-85 scale-100'
          }`}
        />
        <span
          className={`pointer-events-none absolute right-3 bottom-1.5 h-[2.5px] w-[2.5px] rounded-full bg-white/80 transition-all duration-500 ${
            isLight ? 'opacity-0 scale-0' : 'opacity-80 scale-100'
          }`}
        />

        {/* Sliding Circular Thumb (24px × 24px) */}
        <span
          className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full shadow-md transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            isLight
              ? 'translate-x-[26px] bg-white text-amber-500 ring-1 ring-amber-300/60'
              : 'translate-x-0 bg-slate-800 text-amber-200 ring-1 ring-indigo-400/30'
          }`}
        >
          <Sun
            className={`absolute h-3.5 w-3.5 stroke-[2.25] transition-all duration-500 ${
              isLight ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'
            }`}
          />
          <Moon
            className={`absolute h-3.5 w-3.5 stroke-[2.25] transition-all duration-500 ${
              isLight ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'
            }`}
          />
        </span>
      </span>
    </button>
  );
}
