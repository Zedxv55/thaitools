import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { minifyCode } from '../../../utils/devUtils';

export default function CssHtmlMinifierTool() {
  const tool = getToolBySlug('css-html-minifier')!;
  const [codeType, setCodeType] = useState<'css' | 'html'>('css');
  const [input, setInput] = useState(`/* ตัวอย่าง CSS */
.card-box {
  display: flex;
  padding: 16px 24px;
  background-color: #ffffff;
  border-radius: 12px;
}`);

  const minified = useMemo(() => minifyCode(input, codeType), [input, codeType]);
  const rawBytes = new TextEncoder().encode(input).length;
  const minBytes = new TextEncoder().encode(minified).length;
  const savedPct = rawBytes > 0 ? Math.max(0, ((rawBytes - minBytes) / rawBytes) * 100) : 0;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCodeType('css')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                codeType === 'css'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              CSS Minifier
            </button>
            <button
              type="button"
              onClick={() => setCodeType('html')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                codeType === 'html'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              HTML Minifier
            </button>
          </div>

          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
            {rawBytes} B → <strong className="text-teal-700 dark:text-teal-400">{minBytes} B</strong> (ประหยัด{' '}
            {savedPct.toFixed(1)}%)
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="minify-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              โค้ดต้นฉบับ ({codeType.toUpperCase()})
            </label>
            <textarea
              id="minify-input"
              rows={9}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox title="โค้ดที่บีบอัดแล้ว" value={minified} mono className="h-full" />
        </div>
      </div>
    </ToolLayout>
  );
}
