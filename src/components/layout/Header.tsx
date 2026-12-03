import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { useTheme } from './ThemeProvider';

const DESKTOP_NAV_LINKS = [
  { to: '/', label: 'หน้าหลัก' },
  { to: '/category/image', label: 'รูปภาพ' },
  { to: '/category/pdf', label: 'PDF' },
  { to: '/category/finance', label: 'การเงิน' },
  { to: '/category/life', label: 'ชีวิต/สุขภาพ' },
  { to: '/category/dev', label: 'นักพัฒนา' },
  { to: '/category/education', label: 'การศึกษา' },
] as const;

export function Header() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8 h-14">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-teal-600 rounded"
        >
          Thai<span className="text-teal-600 dark:text-teal-400">Tools</span>
        </Link>

        {/* Zone 2: Clean Single-line Nav Links */}
        <nav aria-label="เมนูหลัก" className="hidden lg:flex items-center gap-5 text-sm font-medium">
          {DESKTOP_NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded py-1 ${
                  isActive
                    ? 'text-teal-700 dark:text-teal-400 underline underline-offset-8 decoration-2'
                    : 'text-slate-600 dark:text-slate-300'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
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
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 flex flex-wrap gap-2"
        >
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
            หน้าหลัก
          </NavLink>
          {CATEGORIES.map((cat) => (
            <NavLink
              key={cat.id}
              to={`/category/${cat.id}`}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `rounded-lg px-3 py-1.5 text-sm font-medium whitespace-nowrap ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`
              }
            >
              {cat.name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
