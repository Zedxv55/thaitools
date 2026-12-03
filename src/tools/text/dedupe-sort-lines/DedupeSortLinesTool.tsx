import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { dedupeAndSortLines } from '../../../utils/thaiTextAdvanced';

export default function DedupeSortLinesTool() {
  const tool = getToolBySlug('dedupe-sort-lines')!;
  const [input, setInput] = useState('เชียงใหม่\nกรุงเทพมหานคร\nขอนแก่น\nเชียงใหม่\nภูเก็ต\nกรุงเทพมหานคร\n\nสงขลา');
  const [dedupe, setDedupe] = useState(true);
  const [sort, setSort] = useState<'none' | 'asc' | 'desc'>('asc');
  const [trimLines, setTrimLines] = useState(true);
  const [ignoreEmpty, setIgnoreEmpty] = useState(true);

  const output = useMemo(
    () => dedupeAndSortLines(input, { dedupe, sort, trimLines, ignoreEmpty }),
    [input, dedupe, sort, trimLines, ignoreEmpty],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={dedupe} onChange={(e) => setDedupe(e.target.checked)} className="rounded accent-teal-600" />
            <span>ลบบรรทัดที่ซ้ำออก</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={trimLines} onChange={(e) => setTrimLines(e.target.checked)} className="rounded accent-teal-600" />
            <span>ตัดช่องว่างหัว-ท้าย</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input type="checkbox" checked={ignoreEmpty} onChange={(e) => setIgnoreEmpty(e.target.checked)} className="rounded accent-teal-600" />
            <span>ลบบรรทัดว่างทิ้ง</span>
          </label>
          <div>
            <label htmlFor="dedupe-sort-order" className="sr-only">
              รูปแบบการเรียงลำดับ
            </label>
            <select
              id="dedupe-sort-order"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'none' | 'asc' | 'desc')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="asc">เรียง ก-ฮ / A-Z (น้อย → มาก)</option>
              <option value="desc">เรียง ฮ-ก / Z-A (มาก → น้อย)</option>
              <option value="none">ไม่เรียงลำดับใหม่</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="dedupe-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                รายการข้อความต้นฉบับ ({output.originalCount} บรรทัด)
              </label>
              <button
                type="button"
                onClick={() => setInput('')}
                disabled={!input}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ล้าง</span>
              </button>
            </div>
            <textarea
              id="dedupe-input"
              rows={9}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="วางรายการบรรทัดละ 1 รายการ..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox
            title={`ผลลัพธ์ (${output.resultCount} บรรทัด · ลดลง ${Math.max(0, output.originalCount - output.resultCount)} บรรทัด)`}
            value={output.result}
            className="h-full"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
