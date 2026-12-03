import { CATEGORIES, type CategoryId } from './categories';
import { TOOLS_REGISTRY } from './toolsRegistry';
import type { ToolMeta } from '../types/tool';

export const TOOL_COUNT: number = TOOLS_REGISTRY.length;
export const CATEGORY_COUNT: number = CATEGORIES.length;

export const CATEGORY_TOOL_COUNTS: Readonly<Record<CategoryId, number>> = (() => {
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0])) as Record<CategoryId, number>;
  for (const tool of TOOLS_REGISTRY) {
    if (tool.category in counts) {
      counts[tool.category] += 1;
    }
  }
  return counts;
})();

export function getCategoryToolCount(categoryId: CategoryId): number {
  return CATEGORY_TOOL_COUNTS[categoryId] ?? 0;
}

const MS_PER_DAY = 86_400_000;

export function isToolNew(addedAt?: string, now: Date = new Date()): boolean {
  if (!addedAt || !/^\d{4}-\d{2}-\d{2}$/.test(addedAt)) return false;
  const addedMs = Date.parse(`${addedAt}T00:00:00Z`);
  if (Number.isNaN(addedMs)) return false;
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const diffDays = (todayUtc - addedMs) / MS_PER_DAY;
  return diffDays >= -1 && diffDays <= 30;
}

export function getNewestTools(limit = 8, now: Date = new Date()): ToolMeta[] {
  return TOOLS_REGISTRY
    .filter((tool) => isToolNew(tool.addedAt, now))
    .slice()
    .sort((a, b) => (b.addedAt ?? '').localeCompare(a.addedAt ?? ''))
    .slice(0, limit);
}
