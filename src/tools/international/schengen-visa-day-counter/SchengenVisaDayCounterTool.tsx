import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateSchengenDays, SchengenStay } from '../../../utils/internationalUtils';

export default function SchengenVisaDayCounterTool() {
  const tool = getToolBySlug('schengen-visa-day-counter')!;
  const [checkDate, setCheckDate] = useState('2026-10-15');
  const [stays, setStays] = useState<SchengenStay[]>([
    { entryIso: '2026-06-01', exitIso: '2026-06-20' },
    { entryIso: '2026-10-01', exitIso: '2026-10-15' },
  ]);

  const res = useMemo(() => {
    try {
      return calculateSchengenDays(stays, checkDate);
    } catch {
      return null;
    }
  }, [stays, checkDate]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="max-w-xs">
          <label htmlFor="sch-check" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ต้องการตรวจสอบสิทธิ์ (วันเดินทาง/วันออก)</label>
          <input id="sch-check" type="date" value={checkDate} onChange={(e) => setCheckDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">ประวัติ/แผนการเดินทางเข้าเขตเชงเก้น</span>
            <button
              type="button"
              onClick={() => setStays((s) => [...s, { entryIso: '2026-10-10', exitIso: '2026-10-15' }])}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              เพิ่มทริป
            </button>
          </div>
          {stays.map((st, idx) => (
            <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-900">
              <div>
                <label htmlFor={`ent-${idx}`} className="block text-xs text-slate-500 mb-1">วันเข้าเชงเก้น</label>
                <input id={`ent-${idx}`} type="date" value={st.entryIso} onChange={(e) => setStays((prev) => prev.map((r, i) => (i === idx ? { ...r, entryIso: e.target.value } : r)))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm text-slate-900 dark:text-white" />
              </div>
              <div>
                <label htmlFor={`ext-${idx}`} className="block text-xs text-slate-500 mb-1">วันออกเชงเก้น</label>
                <input id={`ext-${idx}`} type="date" value={st.exitIso} onChange={(e) => setStays((prev) => prev.map((r, i) => (i === idx ? { ...r, exitIso: e.target.value } : r)))} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm text-slate-900 dark:text-white" />
              </div>
              <div className="flex justify-end">
                <button type="button" aria-label={`ลบทริปที่ ${idx + 1}`} onClick={() => setStays((prev) => prev.filter((_, i) => i !== idx))} className="px-3 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 inline-flex items-center gap-1">
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ลบ
                </button>
              </div>
            </div>
          ))}
        </div>
        {res && (
          <ResultBox
            title={`สรุปวันพำนักตามกฎ 90/180 วัน (กรอบเวลา ${res.windowStartIso} ถึง ${checkDate})`}
            copyText={`เชงเก้น 90/180 ณ ${checkDate}: ใช้ไป ${res.usedDays} วัน / เหลือ ${res.remainingDays} วัน`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500">จำนวนวันที่นับรวมในรอบ 180 วัน</div>
                <div className={`text-3xl font-bold tabular-nums ${res.isOverstay ? 'text-rose-600' : 'text-teal-700 dark:text-teal-400'}`}>
                  {res.usedDays} / 90 วัน
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500">โควตาคงเหลือ</div>
                <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{res.remainingDays} วัน</div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
