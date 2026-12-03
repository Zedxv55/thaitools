import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateWaterIntakeMl } from '../../../utils/lifeUtils';

export default function DailyWaterIntakeTool() {
  const tool = getToolBySlug('daily-water-intake')!;
  const [weightKg, setWeightKg] = useState<string>('62');
  const [exerciseMin, setExerciseMin] = useState<string>('30');

  const res = useMemo(() => {
    return calculateWaterIntakeMl(Number(weightKg) || 60, Number(exerciseMin) || 0);
  }, [weightKg, exerciseMin]);

  const summary = `น้ำหนัก ${weightKg} กก. ออกกำลังกาย ${exerciseMin} นาที/วัน -> ควรดื่มน้ำประมาณ ${res.totalMl.toLocaleString('th-TH')} มล. (${res.liters.toFixed(2)} ลิตร หรือ ~${res.glasses250Ml} แก้ว)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำแนะนำทางการแพทย์ (ผู้ป่วยโรคไตหรือโรคหัวใจควรปฏิบัติตามปริมาณน้ำที่แพทย์กำหนด)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wi-weight" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">น้ำหนักตัว (กิโลกรัม)</label>
            <input id="wi-weight" type="number" min={10} max={250} value={weightKg} onChange={(e) => setWeightKg(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="wi-ex" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">เวลาออกกำลังกายเฉลี่ย (นาที/วัน)</label>
            <input id="wi-ex" type="number" min={0} max={300} value={exerciseMin} onChange={(e) => setExerciseMin(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ปริมาณน้ำดื่มที่เหมาะสมต่อวัน" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ปริมาณน้ำแนะนำต่อวัน</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{res.liters.toFixed(2)} ลิตร</div>
              <div className="text-xs text-teal-600 mt-0.5">({res.totalMl.toLocaleString('th-TH')} มิลลิลิตร)</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เทียบเท่าแก้วมาตรฐาน (250 มล.)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">ประมาณ {res.glasses250Ml} แก้ว</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ขวดน้ำดื่ม 600 มล.</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{(res.totalMl / 600).toFixed(1)} ขวด</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
