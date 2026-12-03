import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { escapeHtml, unescapeHtml } from '../../../utils/devUtils';

export default function HtmlEscapeUnescapeTool() {
  const tool = getToolBySlug('html-escape-unescape')!;
  const [mode, setMode] = useState<'escape' | 'unescape'>('escape');
  const [input, setInput] = useState('<div class="card">\n  <h3>สวัสดี "ThaiTools" & Friends</h3>\n</div>');

  const output = useMemo(
    () => (mode === 'escape' ? escapeHtml(input) : unescapeHtml(input)),
    [input, mode],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('escape');
              if (mode === 'unescape' && output) setInput(output);
            }}
            className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
              mode === 'escape'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            HTML Escape (&lt; → &amp;lt;)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('unescape');
              if (mode === 'escape' && output) setInput(output);
            }}
            className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
              mode === 'unescape'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            HTML Unescape (&amp;lt; → &lt;)
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="html-esc-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ข้อความต้นฉบับ
            </label>
            <textarea
              id="html-esc-input"
              rows={8}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox title="ผลลัพธ์" value={output} mono className="h-full" />
        </div>
      </div>
    </ToolLayout>
  );
}
