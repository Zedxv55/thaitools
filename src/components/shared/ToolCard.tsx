import { Link } from 'react-router-dom';
import { ArrowRight, Pin } from 'lucide-react';
import type { ToolMeta } from '../../types/tool';
import { getCategoryById } from '../../data/categories';
import { isToolNew } from '../../data/stats';
import { ToolIcon } from './ToolIcon';

interface ToolCardProps {
  tool: ToolMeta;
  isFavorite?: boolean;
  onToggleFavorite?: (slug: string) => void;
}

export function ToolCard({ tool, isFavorite = false, onToggleFavorite }: ToolCardProps) {
  const category = getCategoryById(tool.category);
  const showNewBadge = isToolNew(tool.addedAt);

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 transition-colors hover:border-teal-500/70 dark:hover:border-teal-500/60">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-700 dark:text-teal-400">
              <ToolIcon name={tool.icon} className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">
                <span className={category?.accentClass}>{category?.name}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{tool.titleEn}</span>
                {showNewBadge && (
                  <span className="ml-1 inline-flex shrink-0 items-center rounded-md bg-emerald-100 dark:bg-emerald-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                    ใหม่
                  </span>
                )}
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                <Link
                  to={`/tools/${tool.slug}`}
                  className="hover:text-teal-700 dark:hover:text-teal-400 focus-visible:outline-2 focus-visible:outline-teal-600 rounded after:absolute after:inset-0 after:z-0"
                >
                  {tool.title}
                </Link>
              </h3>
            </div>
          </div>

          {onToggleFavorite && (
            <button
              type="button"
              onClick={() => onToggleFavorite(tool.slug)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `ลบ ${tool.title} ออกจากเครื่องมือโปรด`
                  : `ปักหมุด ${tool.title} เป็นเครื่องมือโปรด`
              }
              title={isFavorite ? 'เอาออกจากเครื่องมือโปรด' : 'ปักหมุดเป็นเครื่องมือโปรด'}
              className={`relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
                isFavorite
                  ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Pin className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>
          )}
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 text-xs font-medium text-teal-700 dark:text-teal-400">
        <span>เปิดใช้งานฟรี</span>
        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </div>
    </article>
  );
}
