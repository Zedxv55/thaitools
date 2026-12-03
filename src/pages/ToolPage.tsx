import { Component, lazy, Suspense, useEffect, useState, type ComponentType, type ErrorInfo, type LazyExoticComponent, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { SeoGuide, ToolMeta } from '../types/tool';
import { getCategoryById } from '../data/categories';
import { getToolBySlug } from '../data/toolsRegistry';
import { loadToolGuide } from '../data/guides';
import { SITE_CONFIG } from '../config/site';
import { SeoHead } from '../components/seo/SeoHead';
import { ToolGuideContext } from '../components/shared/ToolGuideContext';
import { recordRecentSlug } from '../utils/storage';
import NotFoundPage from './NotFoundPage';

type LazyTool = LazyExoticComponent<ComponentType<object>>;

// Cache React.lazy wrappers by slug outside render/useMemo so React 19 startTransition
// Suspense retries never re-create a fresh lazy wrapper and stall navigation.
const lazyToolCache = new Map<string, LazyTool>();

function getLazyToolComponent(tool: ToolMeta): LazyTool {
  let cached = lazyToolCache.get(tool.slug);
  if (!cached) {
    cached = lazy(tool.component);
    lazyToolCache.set(tool.slug, cached);
  }
  return cached;
}

interface ToolErrorBoundaryProps {
  toolTitle: string;
  children: ReactNode;
}

interface ToolErrorBoundaryState {
  hasError: boolean;
}

class ToolErrorBoundary extends Component<ToolErrorBoundaryProps, ToolErrorBoundaryState> {
  state: ToolErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ToolErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Tool render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto max-w-2xl px-4 py-12">
          <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-slate-900 p-6 sm:p-8 text-center space-y-4">
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              ไม่สามารถโหลดเครื่องมือ {this.props.toolTitle} ได้ชั่วคราว
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              อาจเกิดจากเครือข่ายขาดช่วงขณะดาวน์โหลดโมดูลของเครื่องมือนี้ กรุณาลองใหม่อีกครั้ง
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false })}
                className="rounded-xl bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors"
              >
                ลองโหลดใหม่
              </button>
              <Link
                to="/"
                className="rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                กลับหน้าหลัก
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ToolPageContent({ tool }: { tool: ToolMeta }) {
  const [guideState, setGuideState] = useState<{ slug: string; guide: SeoGuide | null } | null>(null);

  useEffect(() => {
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
  }, [tool.slug]);

  const LazyToolComponent = getLazyToolComponent(tool);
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
      <ToolErrorBoundary key={tool.slug} toolTitle={tool.title}>
        <Suspense
          key={tool.slug}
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
          <LazyToolComponent key={tool.slug} />
        </Suspense>
      </ToolErrorBoundary>
    </ToolGuideContext.Provider>
  );
}

export default function ToolPage() {
  const { slug } = useParams<{ slug: string }>();
  const cleanSlug = slug?.replace(/\/+$/, '');
  const tool = cleanSlug ? getToolBySlug(cleanSlug) : undefined;

  if (!tool) {
    return <NotFoundPage />;
  }

  return <ToolPageContent key={tool.slug} tool={tool} />;
}
