import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateStatistics } from '../../../utils/educationUtils';

export default function StatisticsCalculatorTool() {
  const tool = getToolBySlug('statistics-calculator')!;
  const [input, setInput] = useState<string>('12, 15, 18, 18, 21, 24, 29, 35');

  const numbers = input
    .split(/[\s,;\n\t]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isFinite(n));

  let summary = null;
  let error: string | null = null;
  try {
    summary = calculateStatistics(numbers);
  } catch (err) {
    error = err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง';
  }

  const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(4).replace(/\.?0+$/, ''));

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            ป้อนชุดตัวเลข (คั่นด้วยจุลภาค ช่องว่าง หรือขึ้นบรรทัดใหม่)
          </label>
          <textarea
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น 10, 20, 20, 35, 40"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm"
          />
        </div>

        <ErrorBox message={error} />

        {summary && (
          <ResultBox
            title={`ค่าสถิติเชิงพรรณนา (ทั้งหมด ${summary.count} ค่า)`}
            copyText={`Count=${summary.count}, Mean=${fmt(summary.mean)}, Median=${fmt(summary.median)}, Mode=${
              summary.modes.length ? summary.modes.join(',') : 'ไม่มี'
            }, Sample SD=${fmt(summary.sampleStdDev)}, Pop SD=${fmt(summary.populationStdDev)}`}
          >
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {[
                { label: 'จำนวนข้อมูล (n)', val: String(summary.count) },
                { label: 'ผลรวม (Sum)', val: fmt(summary.sum) },
                { label: 'ค่าเฉลี่ยเลขคณิต (Mean)', val: fmt(summary.mean), highlight: true },
                { label: 'มัธยฐาน (Median)', val: fmt(summary.median), highlight: true },
                {
                  label: 'ฐานนิยม (Mode)',
                  val: summary.modes.length ? summary.modes.join(', ') : 'ไม่มีข้อมูลซ้ำ',
                },
                { label: 'ส่วนเบี่ยงเบนมาตรฐานตัวอย่าง (s)', val: fmt(summary.sampleStdDev), highlight: true },
                { label: 'ส่วนเบี่ยงเบนมาตรฐานประชากร (σ)', val: fmt(summary.populationStdDev) },
                { label: 'ความแปรปรวนตัวอย่าง (s²)', val: fmt(summary.sampleVariance) },
                { label: 'ค่าต่ำสุด (Min)', val: fmt(summary.min) },
                { label: 'ค่าสูงสุด (Max)', val: fmt(summary.max) },
                { label: 'พิสัย (Range)', val: fmt(summary.range) },
                { label: 'Q1 / Q3 / IQR', val: `${fmt(summary.q1)} / ${fmt(summary.q3)} / ${fmt(summary.iqr)}` },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                  <div
                    className={`mt-1 text-base sm:text-lg font-bold tabular-nums ${
                      item.highlight ? 'text-teal-700 dark:text-teal-400' : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {item.val}
                  </div>
                </div>
              ))}
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
