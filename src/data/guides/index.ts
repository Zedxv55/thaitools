import type { SeoGuide } from '../../types/tool';

const guideModules = import.meta.glob<{ default: SeoGuide }>(['./*.ts', '!./index.ts']);

export async function loadToolGuide(slug: string): Promise<SeoGuide | null> {
  const loader = guideModules[`./${slug}.ts`];
  if (!loader) return null;
  const mod = await loader();
  return mod.default;
}
