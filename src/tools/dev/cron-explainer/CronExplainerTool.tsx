import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { explainCronExpression } from '../../../utils/devUtils';

const CRON_PRESETS = [
  { label: 'ทุก ๆ 5 นาที', expr: '*/5 * * * *' },
  { label: 'ทุกต้นชั่วโมง', expr: '0 * * * *' },
  { label: 'ทุกวัน 09:00 น.', expr: '0 9 * * *' },
  { label: 'วันจันทร์–ศุกร์ 09:30 น.', expr: '30 9 * * 1-5' },
  { label: 'วันที่ 1 ของทุกเดือน เที่ยงคืน', expr: '0 0 1 * *' },
];

export default function CronExplainerTool() {
  const tool = getToolBySlug('cron-explainer')!;
  const [expr, setExpr] = useState('30 9 * * 1-5');

  const { parsed, error } = useMemo(() => {
    try {
      return { parsed: explainCronExpression(expr), error: null };
    } catch (err) {
      return {
        parsed: null,
        error: err instanceof Error ? err.message : 'Cron Expression ไม่ถูกต้อง',
      };
    }
  }, [expr]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {CRON_PRESETS.map((p) => (
            <button
              key={p.expr}
              type="button"
              onClick={() => setExpr(p.expr)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              {p.label} ({p.expr})
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="cron-expr-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Cron Expression (5 ส่วน: นาที ชั่วโมง วันที่ เดือน วันในสัปดาห์)
          </label>
          <input
            id="cron-expr-input"
            type="text"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            placeholder="เช่น */15 * * * *"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 font-mono-code text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ErrorBox message={error} />

        {parsed && (
          <div className="space-y-4">
            <ResultBox title="คำอธิบายภาษาไทย" value={parsed.summaryThai} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">รายละเอียดแต่ละฟิลด์</h3>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                  {parsed.breakdown.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">รอบทำงานถัดไป 5 ครั้ง (จำลอง)</h3>
                <ul className="space-y-1.5 font-mono-code text-xs sm:text-sm text-teal-700 dark:text-teal-400">
                  {parsed.nextRuns.length > 0 ? (
                    parsed.nextRuns.map((run, i) => <li key={i}>{i + 1}. {run}</li>)
                  ) : (
                    <li className="text-slate-500 font-sans">ไม่พบรอบทำงานภายใน 35 วันข้างหน้า</li>
                  )}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
