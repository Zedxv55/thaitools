import { useMemo, useState } from 'react';
import { Plus, RotateCcw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { THAI_CAFFEINE_ITEMS } from '../../../utils/fitnessUtils';

export default function CaffeineDailyIntakeTrackerTool() {
  const tool = getToolBySlug('caffeine-daily-intake-tracker')!;
  const [counts, setCounts] = useState<Record<string, number>>({
    'americano-iced': 1,
    'thai-tea': 1,
  });
  const [pregnant, setPregnant] = useState(false);

  const dailyLimitMg = pregnant ? 200 : 400;

  const totalMg = useMemo(
    () =>
      THAI_CAFFEINE_ITEMS.reduce(
        (sum, item) => sum + (counts[item.id] ?? 0) * item.mg,
        0,
      ),
    [counts],
  );

  const pctOfLimit = Math.round((totalMg / dailyLimitMg) * 100);
  const statusText =
    totalMg > dailyLimitMg
      ? `เกินขีดจำกัดแนะนำต่อวัน (${dailyLimitMg} มก.) — ควรลดเครื่องดื่มคาเฟอีนเพิ่ม`
      : totalMg >= dailyLimitMg * 0.75
        ? `ใกล้ถึงขีดจำกัดต่อวันแล้ว (เหลือโควตาอีก ${dailyLimitMg - totalMg} มก.)`
        : `อยู่ในเกณฑ์ปลอดภัยต่อวัน (เหลือโควตาอีก ${dailyLimitMg - totalMg} มก.)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={pregnant}
              onChange={(e) => setPregnant(e.target.checked)}
              className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
            />
            ใช้เกณฑ์สตรีมีครรภ์ / ไวต่อคาเฟอีน (แนะนำไม่เกิน 200 มก./วัน)
          </label>
          <button
            type="button"
            onClick={() => setCounts({})}
            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            ล้างรายการวันนี้
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {THAI_CAFFEINE_ITEMS.map((item) => {
            const qty = counts[item.id] ?? 0;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 flex items-center justify-between gap-2"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900 dark:text-white">{item.label}</div>
                  <div className="text-xs text-slate-500 font-mono">รวม {(qty * item.mg).toLocaleString()} มก.</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label={`ลด ${item.label}`}
                    onClick={() => setCounts((c) => ({ ...c, [item.id]: Math.max(0, (c[item.id] ?? 0) - 1) }))}
                    className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-mono text-sm font-bold tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label={`เพิ่ม ${item.label}`}
                    onClick={() => setCounts((c) => ({ ...c, [item.id]: (c[item.id] ?? 0) + 1 }))}
                    className="h-8 w-8 rounded-lg bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <ResultBox
          title={`ปริมาณคาเฟอีนสะสมวันนี้ (เกณฑ์อ้างอิง FDA ≤ ${dailyLimitMg} มก./วัน)`}
          copyText={`คาเฟอีนวันนี้ ${totalMg} / ${dailyLimitMg} มก. (${pctOfLimit}%) — ${statusText}`}
        >
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <div className={`text-3xl font-bold tabular-nums ${totalMg > dailyLimitMg ? 'text-rose-600 dark:text-rose-400' : 'text-teal-700 dark:text-teal-400'}`}>
                {totalMg.toLocaleString()} / {dailyLimitMg} มก.
              </div>
              <span className="text-sm font-mono font-semibold text-slate-600 dark:text-slate-300">{pctOfLimit}%</span>
            </div>
            <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all ${totalMg > dailyLimitMg ? 'bg-rose-500' : totalMg >= dailyLimitMg * 0.75 ? 'bg-amber-500' : 'bg-teal-600'}`}
                style={{ width: `${Math.min(100, pctOfLimit)}%` }}
              />
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">{statusText}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
