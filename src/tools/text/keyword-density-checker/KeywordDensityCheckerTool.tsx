import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ToolLayout } from '../../../components/shared';
import { analyzeKeywordDensity } from '../../../utils/thaiTextAdvanced';

export default function KeywordDensityCheckerTool() {
  const tool = getToolBySlug('keyword-density-checker')!;
  const [text, setText] = useState(
    'การทำ SEO บทความภาษาไทยที่ดีควรกระจายคีย์เวิร์ดอย่างเป็นธรรมชาติ คีย์เวิร์ดหลักไม่ควรหนาแน่นเกินไป เพราะบทความ SEO ที่อ่านง่ายและมีคุณค่าต่อผู้อ่านจะช่วยให้เว็บไซต์ติดอันดับได้ดีในระยะยาว',
  );

  const analysis = useMemo(() => analyzeKeywordDensity(text), [text]);
  const summaryCsv = useMemo(
    () =>
      ['คำค้น,จำนวนครั้ง,ความหนาแน่น (%)', ...analysis.keywords.map((k) => `${k.word},${k.count},${k.densityPercent.toFixed(2)}%`)].join(
        '\n',
      ),
    [analysis],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4 text-sm">
            <span className="text-slate-600 dark:text-slate-300">
              จำนวนคำที่วิเคราะห์ได้:{' '}
              <strong className="text-teal-700 dark:text-teal-400 tabular-nums">
                {analysis.totalWords.toLocaleString('th-TH')} คำ
              </strong>
            </span>
            <span className="text-slate-600 dark:text-slate-300">
              คำที่ไม่ซ้ำ:{' '}
              <strong className="text-slate-900 dark:text-white tabular-nums">
                {analysis.keywords.length.toLocaleString('th-TH')} คำ
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <CopyButton text={summaryCsv} label="คัดลอกตาราง CSV" size="sm" disabled={analysis.keywords.length === 0} />
            <button
              type="button"
              onClick={() => setText('')}
              disabled={!text}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>ล้าง</span>
            </button>
          </div>
        </div>

        <div>
          <label htmlFor="kw-density-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            บทความหรือข้อความหน้าเว็บที่ต้องการตรวจความหนาแน่นคำค้น (Keyword Density)
          </label>
          <textarea
            id="kw-density-input"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="วางบทความภาษาไทยหรืออังกฤษที่นี่..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        {analysis.keywords.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">อันดับ</th>
                  <th className="px-4 py-3">คำ / คีย์เวิร์ด</th>
                  <th className="px-4 py-3 text-right">จำนวนครั้ง</th>
                  <th className="px-4 py-3 text-right">ความหนาแน่น (%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                {analysis.keywords.map((kw, idx) => (
                  <tr key={kw.word}>
                    <td className="px-4 py-2.5 tabular-nums text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">{kw.word}</td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {kw.count.toLocaleString('th-TH')}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums">
                      <span
                        className={`font-semibold ${
                          kw.densityPercent > 5 ? 'text-amber-600 dark:text-amber-400' : 'text-teal-700 dark:text-teal-400'
                        }`}
                      >
                        {kw.densityPercent.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
