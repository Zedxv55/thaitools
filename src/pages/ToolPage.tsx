import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { SeoGuide } from '../types/tool';
import { getCategoryById } from '../data/categories';
import { getToolBySlug } from '../data/toolsRegistry';
import { loadToolGuide } from '../data/guides';
import { SITE_CONFIG } from '../config/site';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolGuideContext } from '../components/shared/ToolGuideContext';
import { recordRecentSlug } from '../utils/storage';
import NotFoundPage from './NotFoundPage';

export default function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const tool = slug ? getToolBySlug(slug) : undefined;
  const [guideState, setGuideState] = useState<{ slug: string; guide: SeoGuide | null } | null>(null);

  useEffect(() => {
    if (!tool) return;
    let active = true;
    recordRecentSlug(tool.slug);
    window.scrollTo({ top: 0, behavior: 'auto' });

    void loadToolGuide(tool.slug).then((loaded) => {
      if (active) {
        setGuideState({ slug: tool.slug, guide: loaded });
      }
    });

    return () => {
      active = false;
    };
  }, [tool]);

  const LazyToolComponent = useMemo(() => {
    if (!tool) return null;
    return lazy(tool.component);
  }, [tool]);

  if (!tool || !LazyToolComponent) {
    return <NotFoundPage />;
  }

  const activeGuide = guideState?.slug === tool.slug ? guideState.guide : null;
  const category = getCategoryById(tool.category);
  const toolUrl = `${SITE_CONFIG.siteUrl}/tools/${tool.slug}`;

  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareApplication',
      name: tool.title,
      alternateName: tool.titleEn,
      description: tool.description,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'All',
      inLanguage: 'th',
      url: toolUrl,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'THB',
      },
    },
    ...(activeGuide?.faq.length
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: activeGuide.faq.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: {
                '@type': 'Answer',
                text: f.a,
              },
            })),
          },
        ]
      : []),
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'หน้าหลัก',
          item: SITE_CONFIG.siteUrl,
        },
        ...(category
          ? [
              {
                '@type': 'ListItem',
                position: 2,
                name: category.name,
                item: `${SITE_CONFIG.siteUrl}/category/${category.id}`,
              },
            ]
          : []),
        {
          '@type': 'ListItem',
          position: category ? 3 : 2,
          name: tool.title,
          item: toolUrl,
        },
      ],
    },
  ];

  return (
    <ToolGuideContext.Provider value={{ slug: tool.slug, guide: activeGuide }}>
      <SeoHead
        title={`${tool.title} ออนไลน์ฟรี`}
        description={tool.description}
        path={`/tools/${tool.slug}`}
        jsonLd={jsonLd}
      />
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 space-y-4">
              <div className="h-7 w-64 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-4 w-96 max-w-full rounded bg-slate-100 dark:bg-slate-800/70 animate-pulse" />
              <div className="h-48 w-full rounded-xl bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
            </div>
          </div>
        }
      >
        <LazyToolComponent />
      </Suspense>
    </ToolGuideContext.Provider>
  );
}
