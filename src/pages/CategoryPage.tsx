import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { CATEGORIES, getCategoryById } from '../data/categories';
import { getToolsByCategory } from '../data/toolsRegistry';
import { SITE_CONFIG } from '../config/site';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolCard, ToolIcon } from '../components/shared';
import { getFavoriteSlugs, toggleFavoriteSlug } from '../utils/storage';
import NotFoundPage from './NotFoundPage';

export default function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const category = categoryId ? getCategoryById(categoryId) : undefined;
  const [favorites, setFavorites] = useState<string[]>(() => getFavoriteSlugs());

  const tools = useMemo(
    () => (category ? getToolsByCategory(category.id) : []),
    [category],
  );

  if (!category) {
    return <NotFoundPage />;
  }

  const handleToggleFav = (slug: string) => {
    setFavorites(toggleFavoriteSlug(slug));
  };

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `เครื่องมือหมวด${category.name}`,
    description: category.description,
    url: `${SITE_CONFIG.siteUrl}/category/${category.id}`,
    inLanguage: 'th',
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <SeoHead
        title={`เครื่องมือหมวด${category.name} (${tools.length} เครื่องมือ) ออนไลน์ฟรี`}
        description={`รวม ${tools.length} เครื่องมือหมวด${category.name} (${category.nameEn}): ${category.description}`}
        path={`/category/${category.id}`}
        jsonLd={jsonLd}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-teal-600 dark:hover:text-teal-400">
            หน้าหลัก
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-medium text-slate-900 dark:text-slate-100">{category.name}</span>
        </nav>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>ย้อนกลับหน้าหลัก</span>
        </Link>
      </div>

      <header className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
            <ToolIcon name={category.icon} className={`h-6 w-6 ${category.accentClass}`} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{category.nameEn}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              เครื่องมือหมวด{category.name}
            </h1>
          </div>
        </div>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-3xl leading-relaxed">
          {category.description}
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {tools.map((tool) => (
          <ToolCard
            key={tool.id}
            tool={tool}
            isFavorite={favorites.includes(tool.slug)}
            onToggleFavorite={handleToggleFav}
          />
        ))}
      </div>

      <section className="border-t border-slate-200 dark:border-slate-800 pt-8">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">หมวดหมู่อื่น ๆ</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.filter((c) => c.id !== category.id).map((other) => (
            <Link
              key={other.id}
              to={`/category/${other.id}`}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              {other.name}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
