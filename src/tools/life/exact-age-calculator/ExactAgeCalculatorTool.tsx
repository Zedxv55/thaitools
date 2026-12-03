import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateExactAge } from '../../../utils/lifeUtils';

export default function ExactAgeCalculatorTool() {
  const tool = getToolBySlug('exact-age-calculator')!;
  const todayIso = new Date().toISOString().slice(0, 10);
  const [birthDate, setBirthDate] = useState<string>('1996-05-15');
  const [targetDate, setTargetDate] = useState<string>(todayIso);

  const computed = useMemo(() => {
    try {
      const res = calculateExactAge(birthDate, targetDate);
      return { res, error: null as string | null };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [birthDate, targetDate]);

  const summary = computed.res
    ? `อายุ ${computed.res.years} ปี ${computed.res.months} เดือน ${computed.res.days} วัน (เกิดปี พ.ศ. ${computed.res.birthYearBe}, รวม ${computed.res.totalDays.toLocaleString('th-TH')} วัน)`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ea-birth" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              วันเดือนปีเกิด (ค.ศ.)
            </label>
            <input
              id="ea-birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ea-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              คำนวณอายุ ณ วันที่
            </label>
            <input
              id="ea-target"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <ErrorBox message={computed.error} />

        {computed.res && (
          <ResultBox title="ผลลัพธ์อายุของคุณ" actions={<CopyButton text={summary} label="คัดลอกอายุ" />}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">อายุเต็ม</div>
                <div className="mt-1 text-xl font-bold text-teal-800 dark:text-teal-200">
                  {computed.res.years} ปี {computed.res.months} เดือน {computed.res.days} วัน
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">เกิดปี พ.ศ.</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">พ.ศ. {computed.res.birthYearBe}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">รวมจำนวนวันที่มีชีวิตอยู่</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                  {computed.res.totalDays.toLocaleString('th-TH')} วัน
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">นับถอยหลังวันเกิดถัดไป</div>
                <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  {computed.res.daysUntilNextBirthday === 0
                    ? 'สุขสันต์วันเกิดวันนี้!'
                    : `อีก ${computed.res.daysUntilNextBirthday} วัน`}
                </div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
