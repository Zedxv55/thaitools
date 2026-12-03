import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { countBusinessDays } from '../../../utils/lifeUtils';

export default function BusinessDaysCalculatorTool() {
  const tool = getToolBySlug('business-days-calculator')!;
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState<string>(todayIso);
  const [endDate, setEndDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 30);
    return d.toISOString().slice(0, 10);
  });
  const [holidaysText, setHolidaysText] = useState<string>('');

  const computed = useMemo(() => {
    try {
      const holidays = holidaysText
        .split(/[\n,\s]+/)
        .map((s) => s.trim())
        .filter((s) => /^\d{4}-\d{2}-\d{2}$/.test(s));
      const res = countBusinessDays(startDate, endDate, holidays);
      return { res, error: null as string | null };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [startDate, endDate, holidaysText]);

  const summary = computed.res
    ? `จำนวนวันทำการ (จ.-ศ.): ${computed.res.businessDays} วัน จากทั้งหมด ${computed.res.totalCalendarDays} วัน (เสาร์-อาทิตย์ ${computed.res.weekendDays} วัน, วันหยุดนักขัตฤกษ์ที่หักออก ${computed.res.holidayWorkdaysSkipped} วัน)`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bd-start" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันเริ่มต้น</label>
            <input id="bd-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bd-end" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันสิ้นสุด (นับรวมวันแรกและวันสุดท้าย)</label>
            <input id="bd-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <div>
          <label htmlFor="bd-hol" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            วันหยุดราชการ / วันหยุดพิเศษที่ต้องการหักออก (YYYY-MM-DD คั่นด้วยขึ้นบรรทัดใหม่หรือลูกน้ำ)
          </label>
          <textarea
            id="bd-hol"
            rows={3}
            value={holidaysText}
            onChange={(e) => setHolidaysText(e.target.value)}
            placeholder="ตัวอย่าง: 2026-04-13, 2026-04-14, 2026-05-01"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-xs"
          />
        </div>

        <ErrorBox message={computed.error} />

        {computed.res && (
          <ResultBox title="สรุปจำนวนวันทำการ" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">วันทำการจริง (จ.-ศ.)</div>
                <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{computed.res.businessDays} วัน</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">วันปฏิทินทั้งหมด</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{computed.res.totalCalendarDays} วัน</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">วันเสาร์-อาทิตย์</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{computed.res.weekendDays} วัน</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">วันหยุดพิเศษที่ตรงวันทำงาน</div>
                <div className="mt-1 text-xl font-bold text-amber-600 dark:text-amber-400">{computed.res.holidayWorkdaysSkipped} วัน</div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
