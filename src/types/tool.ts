import type { ComponentType } from 'react';
import type { CategoryId } from '../data/categories';

export type { CategoryId };

export interface FaqItem {
  q: string;
  a: string;
}

export interface SeoGuide {
  intro: string;
  steps: string[];
  faq: FaqItem[];
  tips: string[];
}

export interface ToolMeta {
  id: string;
  slug: string;
  title: string;
  titleEn: string;
  description: string;
  keywords: string[];
  category: CategoryId;
  icon: string;
  relatedSlugs: string[];
  addedAt?: string;
  component: () => Promise<{ default: ComponentType }>;
}
