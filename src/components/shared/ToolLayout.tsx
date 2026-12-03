import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronRight, Lightbulb, Pin } from 'lucide-react';
import type { SeoGuide, ToolMeta } from '../../types/tool';
import { getCategoryById } from '../../data/categories';
import { getToolBySlug, getToolsByCategory } from '../../data/toolsRegistry';
import { loadToolGuide } from '../../data/guides';
import { getFavoriteSlugs, toggleFavoriteSlug } from '../../utils/storage';
import { AdSlot } from '../ads/AdSlot';
import { LocalProcessingBadge } from './LocalProcessingBadge';
import { useProvidedToolGuide } from './ToolGuideContext';
import { ToolIcon } from './ToolIcon';

interface ToolLayoutProps {
  tool: ToolMeta;
  children: React.ReactNode;
}

export function ToolLayout({ tool, children }: ToolLayoutProps) {
  const category = getCategoryById(tool.category);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [favorites, setFavorites] = useState<string[]>(() => getFavoriteSlugs());
  const isFav = favorites.includes(tool.slug);

  const { provided, guide: providedGuide } = useProvidedToolGuide(tool.slug);
  const [fallbackGuide, setFallbackGuide] = useState<SeoGuide | null>(null);

  useEffect(() => {
    if (provided) return;
    let active = true;
    void loadToolGuide(tool.slug).then((loaded) => {
      if (active) setFallbackGuide(loaded);
    });
    return () => {
      active = false;
    };
  }, [provided, tool.slug]);

  const seoGuide = provided ? providedGuide : fallbackGuide;

  const handleToggleFav = () => {
    setFavorites(toggleFavoriteSlug(tool.slug));
  };

  const relatedTools = tool.relatedSlugs
    .map((slug) => getToolBySlug(slug))
    .filter((t): t is ToolMeta => Boolean(t));

  const categorySiblings = getToolsByCategory(tool.category)
    .filter((t) => t.slug !== tool.slug)
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
      {/* Breadcrumb & Back Link */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400">
            หน้าหลัก
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {category && (
            <>
              <Link to={`/category/${category.id}`} className="hover:text-teal-600 dark:hover:text-teal-400">
                {category.name}
              </Link>
              <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </>
          )}
          <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{tool.title}</span>
        </nav>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ย้อนกลับหน้าหลัก</span>
        </Link>
      </div>

      {/* Tool Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between border-b border-slate-200 dark:border-slate-800 pb-6">
        <div className="space-y-2.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className={`font-medium ${category?.accentClass}`}>{category?.name}</span>
            <span aria-hidden="true">·</span>
            <span>{tool.titleEn}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {tool.title}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {tool.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <LocalProcessingBadge />
          <button
            type="button"
            onClick={handleToggleFav}
            aria-pressed={isFav}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              isFav
                ? 'border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Pin className={`h-3.5 w-3.5 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            <span>{isFav ? 'ปักหมุดแล้ว' : 'ปักหมุดโปรด'}</span>
          </button>
        </div>
      </div>

      {/* Top AdSlot (kept >= 24px away from controls) */}
      <AdSlot position="top" />

      {/* Main Tool Workspace + Optional Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8 items-start">
        <section
          aria-label="พื้นที่ใช้งานเครื่องมือ"
          className="min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6"
        >
          {children}
        </section>

        <aside className="space-y-6">
          <AdSlot position="sidebar" className="!my-0" />

          {categorySiblings.length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                เครื่องมืออื่นในหมวด{category?.name}
              </h2>
              <ul className="space-y-2">
                {categorySiblings.map((sib) => (
                  <li key={sib.slug}>
                    <Link
                      to={`/tools/${sib.slug}`}
                      className="flex items-center gap-2.5 rounded-lg p-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <ToolIcon name={sib.icon} className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                      <span className="truncate">{sib.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {/* Bottom AdSlot */}
      <AdSlot position="bottom" />

      {/* SEO & User Value Content Section (loaded lazily per tool) */}
      <div className="mt-10 space-y-10 border-t border-slate-200 dark:border-slate-800 pt-10">
        {seoGuide ? (
          <>
            {/* Intro + Steps */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <section className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  เกี่ยวกับเครื่องมือ{tool.title}
                </h2>
                <p className="text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                  {seoGuide.intro}
                </p>
              </section>

              <section className="space-y-3">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">วิธีใช้งาน</h2>
                <ol className="space-y-2.5">
                  {seoGuide.steps.map((step, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-teal-600/10 text-xs font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
                        {i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>

            {/* Tips */}
            {seoGuide.tips.length > 0 && (
              <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/50 p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                  <h2 className="text-lg font-bold text-slate-900 dark:text-white">เคล็ดลับการใช้งาน</h2>
                </div>
                <ul className="space-y-2 text-sm sm:text-base text-slate-600 dark:text-slate-300 list-disc pl-5">
                  {seoGuide.tips.map((tip, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {tip}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* FAQ Accordion */}
            <section aria-labelledby="faq-heading">
              <h2 id="faq-heading" className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                คำถามที่พบบ่อย (FAQ)
              </h2>
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {seoGuide.faq.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={idx}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-2 focus-visible:outline-teal-600"
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm sm:text-base leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.a}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        ) : (
          <div className="space-y-4" aria-hidden="true">
            <div className="h-6 w-56 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
            <div className="h-24 w-full rounded-xl bg-slate-100 dark:bg-slate-800/60 animate-pulse" />
          </div>
        )}

        {/* Related Tools */}
        {relatedTools.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4">เครื่องมือที่เกี่ยวข้อง</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {relatedTools.map((rel) => (
                <Link
                  key={rel.slug}
                  to={`/tools/${rel.slug}`}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-teal-500/70 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2.5 text-teal-700 dark:text-teal-400">
                      <ToolIcon name={rel.icon} className="h-4 w-4 shrink-0" />
                      <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {rel.title}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
                      {rel.description}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
