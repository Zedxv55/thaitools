import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { cleanText, type CleanTextOptions } from '../../../utils/textUtils';

export default function TextCleanerTool() {
  const tool = getToolBySlug('text-cleaner')!;
  const [input, setInput] = useState<string>(
    '   ตัวอย่าง   ข้อความที่มี   ช่องว่างเกิน   \n\n\n   และมีบรรทัดว่างหลายบรรทัด   \n  hello world from thaitools  ',
  );
  const [options, setOptions] = useState<CleanTextOptions>({
    collapseSpaces: true,
    removeBlankLines: true,
    trimLines: true,
    caseMode: 'none',
  });

  const output = useMemo(() => cleanText(input, options), [input, options]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
          <div className="flex flex-wrap gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={options.collapseSpaces}
                onChange={(e) => setOptions((o) => ({ ...o, collapseSpaces: e.target.checked }))}
                className="rounded accent-teal-600"
              />
              <span>ลบเว้นวรรคซ้ำเกิน 1 ช่อง</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={options.trimLines}
                onChange={(e) => setOptions((o) => ({ ...o, trimLines: e.target.checked }))}
                className="rounded accent-teal-600"
              />
              <span>ตัดช่องว่างหน้า-หลังบรรทัด (Trim)</span>
            </label>

            <label className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={options.removeBlankLines}
                onChange={(e) => setOptions((o) => ({ ...o, removeBlankLines: e.target.checked }))}
                className="rounded accent-teal-600"
              />
              <span>ลบบรรทัดว่างทั้งหมด</span>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">ตัวพิมพ์ภาษาอังกฤษ:</span>
            {(
              [
                { id: 'none', label: 'คงเดิม' },
                { id: 'upper', label: 'UPPERCASE' },
                { id: 'lower', label: 'lowercase' },
                { id: 'title', label: 'Title Case' },
                { id: 'sentence', label: 'Sentence case' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOptions((o) => ({ ...o, caseMode: item.id }))}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  options.caseMode === item.id
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="cleaner-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                ข้อความต้นฉบับ
              </label>
              <button
                type="button"
                onClick={() => setInput('')}
                className="text-xs text-rose-600 dark:text-rose-400 hover:underline"
              >
                ล้างข้อความ
              </button>
            </div>
            <textarea
              id="cleaner-input"
              rows={9}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="วางข้อความที่ต้องการจัดระเบียบ..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox
            title="ผลลัพธ์หลังล้างรูปแบบ"
            value={output}
            copyText={output}
            className="flex flex-col"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
