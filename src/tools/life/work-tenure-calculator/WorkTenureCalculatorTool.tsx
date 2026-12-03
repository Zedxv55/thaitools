import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { diffCalendarYmd, formatThaiOfficialDate, parseIsoDate } from '../../../utils/lifeUtils';
import { SEVERANCE_TIERS } from '../../../utils/rates';

export default function WorkTenureCalculatorTool() {
  const tool = getToolBySlug('work-tenure-calculator')!;
  const todayIso = new Date().toISOString().slice(0, 10);
  const [startDate, setStartDate] = useState<string>('2022-06-01');
  const [endDate, setEndDate] = useState<string>(todayIso);
  const [probationDays, setProbationDays] = useState<string>('119');

  const computed = useMemo(() => {
    try {
      const s = parseIsoDate(startDate);
      const e = parseIsoDate(endDate);
      if (s.getTime() > e.getTime()) {
        throw new Error('วันเริ่มงานต้องไม่เกินวันสิ้นสุด');
      }
      const diff = diffCalendarYmd(s, e);
      const probDays = Math.max(1, Number(probationDays) || 119);
      const probEnd = new Date(s.getTime() + (probDays - 1) * 24 * 60 * 60 * 1000);
      const probIso = probEnd.toISOString().slice(0, 10);
      const probThai = formatThaiOfficialDate(probIso);
      const tier =
        SEVERANCE_TIERS.find((t) => diff.totalDays >= t.minDays && diff.totalDays < t.maxDaysExclusive) ??
        SEVERANCE_TIERS[SEVERANCE_TIERS.length - 1];

      return {
        res: {
          ...diff,
          probEndIso: probIso,
          probEndThai: probThai.thaiFullDate,
          severanceDays: tier.compensationDays,
          severanceLabel: tier.label,
        },
        error: null as string | null,
      };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [startDate, endDate, probationDays]);

  const summary = computed.res
    ? `อายุงาน ${computed.res.years} ปี ${computed.res.months} เดือน ${computed.res.days} วัน (${computed.res.totalDays} วัน) | ครบกำหนดทดลองงาน ${computed.res.probEndThai} | เกณฑ์ค่าชดเชยเลิกจ้าง ${computed.res.severanceDays} วัน`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="wt-start" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันที่เริ่มงาน</label>
            <input id="wt-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="wt-end" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">คำนวณถึงวันที่ (ปัจจุบัน/วันลาออก)</label>
            <input id="wt-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="wt-prob" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนวันทดลองงาน</label>
            <select id="wt-prob" value={probationDays} onChange={(e) => setProbationDays(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm">
              <option value="90">90 วัน</option>
              <option value="119">119 วัน (มาตรฐานกฎหมายไทย)</option>
              <option value="120">120 วัน</option>
            </select>
          </div>
        </div>

        <ErrorBox message={computed.error} />

        {computed.res && (
          <ResultBox title="สรุปอายุงานและสิทธิประโยชน์ตามอายุงาน" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">อายุงานรวม</div>
                <div className="mt-1 text-xl font-bold text-teal-800 dark:text-teal-200">
                  {computed.res.years} ปี {computed.res.months} เดือน {computed.res.days} วัน
                </div>
                <div className="text-xs text-teal-600 mt-0.5">({computed.res.totalDays.toLocaleString('th-TH')} วัน)</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">วันครบกำหนดทดลองงาน ({probationDays} วัน)</div>
                <div className="mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">{computed.res.probEndThai}</div>
                <div className="text-xs text-slate-400 mt-0.5">{computed.res.probEndIso}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">เกณฑ์ชดเชยเลิกจ้าง (พ.ร.บ. คุ้มครองฯ)</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{computed.res.severanceDays} วัน</div>
                <div className="text-xs text-slate-400 mt-0.5">{computed.res.severanceLabel}</div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
