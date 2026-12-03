import { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { formatAndValidateJson } from '../../../utils/textUtils';

const SAMPLE_JSON = `{"service":"ThaiTools","version":1,"free":true,"features":["รูปภาพ","PDF","คำนวณไทย"],"meta":{"clientSide":true,"currency":"THB"}}`;

export default function JsonFormatterTool() {
  const tool = getToolBySlug('json-formatter')!;
  const [input, setInput] = useState<string>(SAMPLE_JSON);
  const [indent, setIndent] = useState<2 | 4 | '\t'>(2);
  const [mode, setMode] = useState<'pretty' | 'minify'>('pretty');

  const result = useMemo(() => formatAndValidateJson(input, indent), [input, indent]);

  const outputText = result.valid
    ? mode === 'pretty'
      ? result.formatted ?? ''
      : result.minified ?? ''
    : '';

  const downloadBlob = useMemo(() => {
    if (!outputText) return null;
    return new Blob([outputText], { type: 'application/json;charset=utf-8' });
  }, [outputText]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setMode('pretty')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  mode === 'pretty'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                จัดรูปแบบสวยงาม (Format)
              </button>
              <button
                type="button"
                onClick={() => setMode('minify')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  mode === 'minify'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                ย่อบรรทัดเดียว (Minify)
              </button>
            </div>

            {mode === 'pretty' && (
              <select
                aria-label="ขนาดย่อหน้า"
                value={indent}
                onChange={(e) => {
                  const v = e.target.value;
                  setIndent(v === '\t' ? '\t' : (Number(v) as 2 | 4));
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs text-slate-900 dark:text-white"
              >
                <option value={2}>2 Spaces</option>
                <option value={4}>4 Spaces</option>
                <option value={'\t'}>Tab</option>
              </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_JSON)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200"
            >
              วางตัวอย่าง
            </button>
            <button
              type="button"
              onClick={() => setInput('')}
              className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline px-1"
            >
              ล้าง
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <label htmlFor="json-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              JSON นำเข้า
            </label>
            <textarea
              id="json-input"
              rows={12}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder='วางข้อมูล JSON ที่นี่ เช่น {"key": "value"}'
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-xs sm:text-sm font-mono-code leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <div className="space-y-3">
            {result.valid ? (
              <>
                <div className="flex items-center gap-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 px-3.5 py-2 text-xs sm:text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>JSON ถูกต้องตามมาตรฐาน</span>
                </div>
                <ResultBox
                  title={mode === 'pretty' ? 'JSON ที่จัดรูปแบบแล้ว' : 'JSON แบบย่อ (Minified)'}
                  value={outputText}
                  copyText={outputText}
                  mono
                  actions={
                    <DownloadButton
                      blob={downloadBlob}
                      filename="formatted.json"
                      label="โหลด .json"
                      variant="secondary"
                    />
                  }
                />
              </>
            ) : (
              <ErrorBox message={result.errorMessage} />
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
