import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, LayoutGrid, Menu, Moon, Sun, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { CATEGORY_TOOL_COUNTS, TOOL_COUNT } from '../../data/stats';
import { useTheme } from './ThemeProvider';
import { ToolIcon } from '../shared/ToolIcon';

export function Header() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const megaContainerRef = useRef<HTMLDivElement | null>(null);
  const megaTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const hoverOpenedAtRef = useRef<number>(0);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
    setMegaOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!megaOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      if (megaContainerRef.current && !megaContainerRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        megaTriggerRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [megaOpen]);

  const cancelScheduledClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 150);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 sm:gap-6 px-4 sm:px-6 lg:px-8 h-14">
        {/* Zone 1: Light/Dark Theme-Aware Brand Logo */}
        <Link
          to="/"
          aria-label="ThaiTools หน้าหลัก"
          className="flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1"
        >
          <picture className="dark:hidden">
            <source srcSet="/logo.webp" type="image/webp" />
            <img
              src="/logo.png"
              alt="ThaiTools"
              width={128}
              height={36}
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </picture>
          <picture className="hidden dark:block">
            <source srcSet="/logo-dark.webp" type="image/webp" />
            <img
              src="/logo-dark.png"
              alt="ThaiTools"
              width={128}
              height={36}
              decoding="async"
              className="h-8 sm:h-9 w-auto object-contain"
            />
          </picture>
        </Link>

        {/* Zone 2: Clean Desktop Navigation + Auto-generated Categories Mega-Menu */}
        <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-6 text-sm font-medium">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `whitespace-nowrap shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1 ${
                isActive
                  ? 'text-teal-700 dark:text-teal-400 underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            หน้าหลัก
          </NavLink>

          <div
            ref={megaContainerRef}
            className="relative"
            onMouseEnter={() => {
              cancelScheduledClose();
              if (!megaOpen) {
                hoverOpenedAtRef.current = Date.now();
                setMegaOpen(true);
              }
            }}
            onMouseLeave={scheduleClose}
          >
            <button
              ref={megaTriggerRef}
              type="button"
              aria-expanded={megaOpen}
              aria-haspopup="true"
              aria-controls="header-categories-megamenu"
              onClick={() => {
                setMegaOpen((prev) => {
                  if (prev && Date.now() - hoverOpenedAtRef.current < 450) {
                    return true;
                  }
                  return !prev;
                });
              }}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1 ${
                megaOpen || pathname.startsWith('/category/')
                  ? 'text-teal-700 dark:text-teal-400 font-semibold'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="h-4 w-4" aria-hidden="true" />
              <span>หมวดหมู่ ({CATEGORIES.length})</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {megaOpen && (
              <div
                id="header-categories-megamenu"
                role="region"
                aria-label="รายการหมวดหมู่เครื่องมือทั้งหมด"
                className="fixed left-1/2 -translate-x-1/2 top-14 mt-1 w-[min(96vw,56rem)] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl p-4 sm:p-5 z-50"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-3">
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">
                      หมวดหมู่เครื่องมือทั้งหมด ({CATEGORIES.length} หมวด)
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      รวม {TOOL_COUNT.toLocaleString('th-TH')} เครื่องมือออนไลน์ฟรี ประมวลผลในเบราว์เซอร์ 100%
                    </p>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setMegaOpen(false)}
                    className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline whitespace-nowrap"
                  >
                    ดูทั้งหมด →
                  </Link>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 max-h-[68vh] overflow-y-auto pr-1">
                  {CATEGORIES.map((cat) => {
                    const count = CATEGORY_TOOL_COUNTS[cat.id] ?? 0;
                    const isCurrent = pathname === `/category/${cat.id}`;
                    return (
                      <Link
                        key={cat.id}
                        to={`/category/${cat.id}`}
                        onClick={() => setMegaOpen(false)}
                        className={`flex items-start gap-2.5 rounded-xl p-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
                          isCurrent
                            ? 'bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800">
                          <ToolIcon name={cat.icon} className={`h-4 w-4 ${cat.accentClass}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                              {cat.name}
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                              {count}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {cat.nameEn}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <NavLink
            to="/about"
            className={({ isActive }) =>
              `whitespace-nowrap shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1 ${
                isActive
                  ? 'text-teal-700 dark:text-teal-400 underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            เกี่ยวกับเรา
          </NavLink>

          <NavLink
            to="/privacy"
            className={({ isActive }) =>
              `whitespace-nowrap shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1 ${
                isActive
                  ? 'text-teal-700 dark:text-teal-400 underline underline-offset-8 decoration-2'
                  : 'text-slate-600 dark:text-slate-300'
              }`
            }
          >
            ความเป็นส่วนตัว
          </NavLink>
        </nav>

        {/* Zone 3: Theme Toggle + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={resolvedTheme === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด'}
            title={resolvedTheme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            {resolvedTheme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
                <span className="hidden sm:inline">โหมดสว่าง</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" aria-hidden="true" />
                <span className="hidden sm:inline">โหมดมืด</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'ปิดเมนูนำทาง' : 'เปิดเมนูนำทาง'}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="เมนูบนมือถือ"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 max-h-[75vh] overflow-y-auto space-y-3"
        >
          <div className="flex flex-wrap gap-2">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`
              }
            >
              หน้าหลัก ({TOOL_COUNT})
            </NavLink>
            <NavLink
              to="/about"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`
              }
            >
              เกี่ยวกับเรา
            </NavLink>
            <NavLink
              to="/privacy"
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`
              }
            >
              ความเป็นส่วนตัว
            </NavLink>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-2.5">
            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
              หมวดหมู่เครื่องมือ ({CATEGORIES.length})
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {CATEGORIES.map((cat) => (
                <NavLink
                  key={cat.id}
                  to={`/category/${cat.id}`}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                    }`
                  }
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <ToolIcon name={cat.icon} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{cat.name}</span>
                  </span>
                  <span className="text-xs opacity-80 tabular-nums shrink-0">
                    {CATEGORY_TOOL_COUNTS[cat.id] ?? 0}
                  </span>
                </NavLink>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
