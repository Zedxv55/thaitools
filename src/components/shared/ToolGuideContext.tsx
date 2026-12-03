import { createContext, useContext } from 'react';
import type { SeoGuide } from '../../types/tool';

export interface ToolGuideContextValue {
  slug: string;
  guide: SeoGuide | null;
}

export const ToolGuideContext = createContext<ToolGuideContextValue | null>(null);

export function useProvidedToolGuide(slug: string): { provided: boolean; guide: SeoGuide | null } {
  const ctx = useContext(ToolGuideContext);
  if (ctx && ctx.slug === slug) {
    return { provided: true, guide: ctx.guide };
  }
  return { provided: false, guide: null };
}
