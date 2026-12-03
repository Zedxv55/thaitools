import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { diffCalendarYmd, parseIsoDate } from '../../../utils/lifeUtils';

export default function DateDifferenceCalculatorTool() {
  const tool = getToolBySlug('date-difference-calculator')!;
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 90);
    return d.toISOString().slice(0, 10);
  });
  const [includeEndDay, setIncludeEndDay] = useState<boolean>(false);

  const computed = useMemo(() => {
    try {
      const s = parseIsoDate(startDate);
      const e = parseIsoDate(endDate);
      const diff = diffCalendarYmd(s, e);
      const totalDays = diff.totalDays + (includeEndDay ? 1 : 0);
      return {
        res: {
          ...diff,
          totalDays,
          weeks: Math.floor(totalDays / 7),
          remDays: totalDays % 7,
          hours: totalDays * 24,
        },
        error: null as string | null,
      };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [startDate, endDate, includeEndDay]);

  const summary = computed.res
    ? `ระยะห่าง ${computed.res.totalDays.toLocaleString('th-TH')} วัน (${computed.res.years} ปี ${computed.res.months} เดือน ${computed.res.days} วัน | ${computed.res.weeks} สัปดาห์ ${computed.res.remDays} วัน)`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dd-start" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันที่เริ่มต้น</label>
            <input id="dd-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="dd-end" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันที่สิ้นสุด</label>
            <input id="dd-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input type="checkbox" checked={includeEndDay} onChange={(e) => setIncludeEndDay(e.target.checked)} className="accent-teal-600 rounded" />
          นับรวมวันสุดท้ายเข้าไปด้วย (+1 วัน)
        </label>

        <ErrorBox message={computed.error} />

        {computed.res && (
          <ResultBox title="ระยะเวลาระหว่างสองวันที่" actions={<CopyButton text={summary} label="คัดลอกผลลัพธ์" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">จำนวนวันทั้งหมด</div>
                <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{computed.res.totalDays.toLocaleString('th-TH')} วัน</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">แบบปี / เดือน / วัน</div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {computed.res.years} ปี {computed.res.months} ด. {computed.res.days} ว.
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">จำนวนสัปดาห์</div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {computed.res.weeks.toLocaleString('th-TH')} สัปดาห์ {computed.res.remDays} วัน
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">จำนวนชั่วโมง</div>
                <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">
                  {computed.res.hours.toLocaleString('th-TH')} ชม.
                </div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
