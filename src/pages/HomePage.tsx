import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Clock, Pin, Search, Sparkles, X } from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { CATEGORY_TOOL_COUNTS, getNewestTools, TOOL_COUNT } from '../data/stats';
import { getToolBySlug, TOOLS_REGISTRY } from '../data/toolsRegistry';
import { SITE_CONFIG } from '../config/site';
import { SeoHead } from '../components/seo/SeoHead';
import { LocalProcessingBadge, ToolCard, ToolIcon } from '../components/shared';
import { searchTools } from '../utils/search';
import { getFavoriteSlugs, getRecentSlugs, toggleFavoriteSlug } from '../utils/storage';
import type { ToolMeta } from '../types/tool';

const PAGE_SIZE = 60;

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';
  const [rawQuery, setRawQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [visibleLimit, setVisibleLimit] = useState<number>(PAGE_SIZE);
  const [favorites, setFavorites] = useState<string[]>(() => getFavoriteSlugs());
  const [recents] = useState<string[]>(() => getRecentSlugs());

  // Sync ?q= changes triggered externally (e.g., from Assistant Orb)
  useEffect(() => {
    const paramQ = searchParams.get('q') ?? '';
    if (paramQ !== rawQuery && paramQ !== debouncedQuery) {
      setRawQuery(paramQ);
      setDebouncedQuery(paramQ);
      setSelectedCategory('all');
      setVisibleLimit(PAGE_SIZE);
    }
  }, [searchParams]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(rawQuery);
      setVisibleLimit(PAGE_SIZE);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [rawQuery]);

  const clearSearch = () => {
    setRawQuery('');
    setDebouncedQuery('');
    if (searchParams.has('q')) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next, { replace: true });
    }
  };

  const filteredTools = useMemo(
    () => searchTools(TOOLS_REGISTRY, debouncedQuery, selectedCategory),
    [debouncedQuery, selectedCategory],
  );

  const visibleTools = useMemo(
    () => filteredTools.slice(0, visibleLimit),
    [filteredTools, visibleLimit],
  );

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((slug) => getToolBySlug(slug))
        .filter((t): t is ToolMeta => Boolean(t)),
    [favorites],
  );

  const recentTools = useMemo(
    () =>
      recents
        .map((slug) => getToolBySlug(slug))
        .filter((t): t is ToolMeta => Boolean(t)),
    [recents],
  );

  const newestTools = useMemo(() => getNewestTools(6), []);

  const handleToggleFav = (slug: string) => {
    setFavorites(toggleFavoriteSlug(slug));
  };

  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.siteUrl,
      inLanguage: 'th',
      description: SITE_CONFIG.defaultDescription,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: SITE_CONFIG.brandName,
      url: SITE_CONFIG.siteUrl,
      logo: `${SITE_CONFIG.siteUrl}/logo-mark.png`,
      email: SITE_CONFIG.contactEmail,
    },
  ];

  const showQuickSections = !debouncedQuery.trim() && selectedCategory === 'all';

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
      <SeoHead
        title={`${SITE_CONFIG.brandName} – ศูนย์รวม ${TOOL_COUNT} เครื่องมือออนไลน์ฟรีภาษาไทย 100% ในเบราว์เซอร์`}
        description={SITE_CONFIG.defaultDescription}
        path="/"
        jsonLd={homeJsonLd}
      />

      {/* Hero + Search Focal Anchor */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-10">
        <div className="max-w-3xl space-y-4">
          <LocalProcessingBadge />
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-slate-900 dark:text-white text-balance leading-tight">
            ศูนย์รวม {TOOL_COUNT.toLocaleString('th-TH')} เครื่องมือออนไลน์ฟรี สำหรับคนไทย
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            รวม {TOOL_COUNT.toLocaleString('th-TH')} เครื่องมือครอบคลุม {CATEGORIES.length} หมวดหมู่ จัดการรูปภาพ เอกสาร PDF ข้อความ การเงิน ภาษี และเครื่องมือนักพัฒนา ครบจบในหน้าเดียว ไม่ต้องติดตั้งโปรแกรม
          </p>
        </div>

        {/* Search Input */}
        <div className="mt-7 max-w-2xl">
          <label htmlFor="tool-search" className="sr-only">
            ค้นหาเครื่องมือที่ต้องการ
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-4 h-5 w-5 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="tool-search"
              type="search"
              value={rawQuery}
              onChange={(e) => setRawQuery(e.target.value)}
              placeholder={`ค้นหาจาก ${TOOL_COUNT.toLocaleString('th-TH')} เครื่องมือ เช่น บีบอัดภาพ, รวม PDF, VAT, PromptPay...`}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 pl-12 pr-11 py-3.5 text-sm sm:text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-2 focus:outline-teal-600"
            />
            {rawQuery && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="ล้างคำค้นหา"
                className="absolute right-3 rounded-lg p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mt-5 flex flex-wrap items-center gap-2" role="group" aria-label="กรองตามหมวดหมู่">
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('all');
              setVisibleLimit(PAGE_SIZE);
            }}
            className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              selectedCategory === 'all'
                ? 'bg-teal-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            ทั้งหมด ({TOOL_COUNT})
          </button>

          {CATEGORIES.map((cat) => {
            const count = CATEGORY_TOOL_COUNTS[cat.id] ?? 0;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.id);
                  setVisibleLimit(PAGE_SIZE);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                <ToolIcon name={cat.icon} className="h-3.5 w-3.5" />
                <span>
                  {cat.name} ({count})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Newest Tools Section (within 30 days) */}
      {showQuickSections && newestTools.length > 0 && (
        <section aria-labelledby="newest-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h2 id="newest-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              เพิ่มใหม่ล่าสุด
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {newestTools.map((tool) => (
              <ToolCard
                key={`new-${tool.slug}`}
                tool={tool}
                isFavorite={favorites.includes(tool.slug)}
                onToggleFavorite={handleToggleFav}
              />
            ))}
          </div>
        </section>
      )}

      {/* Favorites Section */}
      {showQuickSections && favoriteTools.length > 0 && (
        <section aria-labelledby="favorites-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Pin className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <h2 id="favorites-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              เครื่องมือโปรดของคุณ
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteTools.map((tool) => (
              <ToolCard
                key={`fav-${tool.slug}`}
                tool={tool}
                isFavorite
                onToggleFavorite={handleToggleFav}
              />
            ))}
          </div>
        </section>
      )}

      {/* Recently Used Section */}
      {showQuickSections && recentTools.length > 0 && (
        <section aria-labelledby="recents-heading" className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            <h2 id="recents-heading" className="text-lg font-bold text-slate-900 dark:text-white">
              ใช้งานล่าสุด
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {recentTools.slice(0, 4).map((tool) => (
              <Link
                key={`recent-${tool.slug}`}
                to={`/tools/${tool.slug}`}
                className="flex items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 hover:border-teal-500/70 transition-colors"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-teal-700 dark:text-teal-400">
                  <ToolIcon name={tool.icon} className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {tool.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{tool.titleEn}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* All / Filtered Tools Grid */}
      <section aria-labelledby="all-tools-heading" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="all-tools-heading" className="text-xl font-bold text-slate-900 dark:text-white">
            {debouncedQuery.trim()
              ? `ผลการค้นหา "${debouncedQuery.trim()}"`
              : selectedCategory === 'all'
                ? 'เครื่องมือทั้งหมด'
                : `หมวด${CATEGORIES.find((c) => c.id === selectedCategory)?.name ?? ''}`}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums">
            พบ {filteredTools.length.toLocaleString('th-TH')} จาก {TOOL_COUNT.toLocaleString('th-TH')} เครื่องมือ
          </p>
        </div>

        {visibleTools.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900 dark:text-white">
              ไม่พบเครื่องมือที่ตรงกับคำค้นหา "{debouncedQuery}"
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              ลองค้นหาด้วยคำสั้น ๆ เช่น ภาพ, PDF, VAT, คำนวณ, QR หรือล้างตัวกรองเพื่อดูเครื่องมือทั้งหมด
            </p>
            <button
              type="button"
              onClick={() => {
                clearSearch();
                setSelectedCategory('all');
              }}
              className="rounded-lg bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              แสดงเครื่องมือทั้งหมด ({TOOL_COUNT})
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {visibleTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  isFavorite={favorites.includes(tool.slug)}
                  onToggleFavorite={handleToggleFav}
                />
              ))}
            </div>

            {filteredTools.length > visibleLimit && (
              <div className="flex justify-center pt-4">
                <button
                  type="button"
                  onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                  className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  โหลดเครื่องมือเพิ่มเติม ({filteredTools.length - visibleLimit} รายการ)
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* Categories Directory */}
      <section aria-labelledby="categories-heading" className="border-t border-slate-200 dark:border-slate-800 pt-10 space-y-5">
        <h2 id="categories-heading" className="text-xl font-bold text-slate-900 dark:text-white">
          สำรวจตามหมวดหมู่ ({CATEGORIES.length} หมวด)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORIES.map((cat) => {
            const count = CATEGORY_TOOL_COUNTS[cat.id] ?? 0;
            return (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 hover:border-teal-500/70 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <ToolIcon name={cat.icon} className={`h-5 w-5 ${cat.accentClass}`} />
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    {count} เครื่องมือ
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
