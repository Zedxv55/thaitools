import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { calculatePregnancyDueDate, formatThaiOfficialDate } from '../../../utils/lifeUtils';

export default function PregnancyDueDateCalculatorTool() {
  const tool = getToolBySlug('pregnancy-due-date-calculator')!;
  const [lmpDate, setLmpDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() - 70);
    return d.toISOString().slice(0, 10);
  });

  const computed = useMemo(() => {
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const res = calculatePregnancyDueDate(lmpDate, todayIso);
      const dueThai = formatThaiOfficialDate(res.dueDateIso);
      return { res, dueThai, error: null as string | null };
    } catch (err) {
      return { res: null, dueThai: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [lmpDate]);

  const summary = computed.res && computed.dueThai
    ? `อายุครรภ์ปัจจุบัน ${computed.res.gestationalWeeks} สัปดาห์ ${computed.res.gestationalDaysRemainder} วัน (ไตรมาสที่ ${computed.res.trimester}) | กำหนดคลอดโดยประมาณ: ${computed.dueThai.thaiFullDate}`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำแนะนำทางการแพทย์ (วันคลอดจริงขึ้นอยู่กับผลการตรวจอัลตราซาวด์และคำวินิจฉัยของสูติแพทย์)
        </div>

        <div>
          <label htmlFor="pd-lmp" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            วันแรกของประจำเดือนครั้งสุดท้าย (LMP)
          </label>
          <input id="pd-lmp" type="date" value={lmpDate} onChange={(e) => setLmpDate(e.target.value)} className="w-full max-w-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
        </div>

        <ErrorBox message={computed.error} />

        {computed.res && computed.dueThai && (
          <ResultBox title="ผลประมาณการอายุครรภ์และวันกำหนดคลอด (40 สัปดาห์)" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">วันครบกำหนดคลอดโดยประมาณ</div>
                <div className="mt-1 text-base font-bold text-teal-800 dark:text-teal-200">{computed.dueThai.thaiFullDate}</div>
                <div className="text-xs text-teal-600 mt-0.5">{computed.res.dueDateIso}</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">อายุครรภ์ปัจจุบัน</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                  {computed.res.gestationalWeeks} สัปดาห์ {computed.res.gestationalDaysRemainder} วัน
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">ไตรมาสของการตั้งครรภ์</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">ไตรมาสที่ {computed.res.trimester}</div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
