import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { joinTextLines, splitTextToLines } from '../../../utils/thaiTextAdvanced';

export default function JoinSplitLinesTool() {
  const tool = getToolBySlug('join-split-lines')!;
  const [mode, setMode] = useState<'join' | 'split'>('join');
  const [input, setInput] = useState('กรุงเทพฯ\nเชียงใหม่\nขอนแก่น\nภูเก็ต');
  const [delimiter, setDelimiter] = useState(', ');
  const [quote, setQuote] = useState('');
  const [trim, setTrim] = useState(true);
  const [skipEmpty, setSkipEmpty] = useState(true);

  const output = useMemo(() => {
    if (mode === 'join') {
      return joinTextLines(input, { delimiter, trimLines: trim, skipEmpty, quote });
    }
    return splitTextToLines(input, { delimiter, trimItems: trim, skipEmpty });
  }, [mode, input, delimiter, quote, trim, skipEmpty]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('join')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'join'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              รวมหลายบรรทัด → ข้อความเดียว
            </button>
            <button
              type="button"
              onClick={() => setMode('split')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'split'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              แยกข้อความด้วยตัวคั่น → หลายบรรทัด
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <div>
            <label htmlFor="join-split-delim" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ตัวคั่น (Delimiter)
            </label>
            <input
              id="join-split-delim"
              type="text"
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
              placeholder="เช่น , หรือ | หรือ ;"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 font-mono-code text-sm"
            />
          </div>

          {mode === 'join' && (
            <div>
              <label htmlFor="join-quote" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                ครอบแต่ละรายการด้วย
              </label>
              <select
                id="join-quote"
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
              >
                <option value="">ไม่ครอบ</option>
                <option value="'">Single Quote (&apos;...&apos;) สำหรับ SQL IN</option>
                <option value='"'>Double Quote (&quot;...&quot;) สำหรับ JSON/CSV</option>
              </select>
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer self-end pb-1">
            <input type="checkbox" checked={trim} onChange={(e) => setTrim(e.target.checked)} className="accent-teal-600" />
            <span>ตัดช่องว่างหัว-ท้าย</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer self-end pb-1">
            <input type="checkbox" checked={skipEmpty} onChange={(e) => setSkipEmpty(e.target.checked)} className="accent-teal-600" />
            <span>ข้ามบรรทัด/ค่าที่ว่าง</span>
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="join-split-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ข้อความต้นฉบับ
            </label>
            <textarea
              id="join-split-input"
              rows={8}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox title="ผลลัพธ์" value={output} mono className="h-full" />
        </div>
      </div>
    </ToolLayout>
  );
}
