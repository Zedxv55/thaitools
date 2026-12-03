import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateBodyFatUsNavy } from '../../../utils/lifeUtils';

export default function IdealWeightBodyFatTool() {
  const tool = getToolBySlug('ideal-weight-body-fat')!;
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [heightCm, setHeightCm] = useState<string>('172');
  const [neckCm, setNeckCm] = useState<string>('37');
  const [waistCm, setWaistCm] = useState<string>('82');
  const [hipCm, setHipCm] = useState<string>('95');

  const res = useMemo(() => {
    return calculateBodyFatUsNavy({
      gender,
      heightCm: Number(heightCm) || 170,
      neckCm: Number(neckCm) || 35,
      waistCm: Number(waistCm) || 80,
      hipCm: Number(hipCm) || 95,
    });
  }, [gender, heightCm, neckCm, waistCm, hipCm]);

  const summary = `ส่วนสูง ${heightCm} ซม. | ช่วงน้ำหนักอุดมคติ (BMI เอเชีย 18.5–22.9): ${res.idealWeightMinKg.toFixed(1)}–${res.idealWeightMaxKg.toFixed(1)} กก. | ประมาณการไขมันในร่างกาย (US Navy): ${res.bodyFatPercent.toFixed(1)}%`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำแนะนำทางการแพทย์ (สูตร US Navy และเกณฑ์ BMI คนเอเชีย 18.5–22.9)
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <label htmlFor="bf-gen" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เพศ</label>
            <select id="bf-gen" value={gender} onChange={(e) => setGender(e.target.value as 'male' | 'female')} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm">
              <option value="male">ชาย</option>
              <option value="female">หญิง</option>
            </select>
          </div>
          <div>
            <label htmlFor="bf-h" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ส่วนสูง (ซม.)</label>
            <input id="bf-h" type="number" min={100} max={250} value={heightCm} onChange={(e) => setHeightCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bf-n" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">รอบคอ (ซม.)</label>
            <input id="bf-n" type="number" min={20} max={80} value={neckCm} onChange={(e) => setNeckCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bf-w" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">รอบเอว (ซม.)</label>
            <input id="bf-w" type="number" min={40} max={200} value={waistCm} onChange={(e) => setWaistCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          {gender === 'female' && (
            <div>
              <label htmlFor="bf-hip" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">รอบสะโพก (ซม.)</label>
              <input id="bf-hip" type="number" min={40} max={200} value={hipCm} onChange={(e) => setHipCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
            </div>
          )}
        </div>

        <ResultBox title="ผลคำนวณน้ำหนักอุดมคติและเปอร์เซ็นต์ไขมัน" actions={<CopyButton text={summary} label="คัดลอกผลลัพธ์" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">เปอร์เซ็นต์ไขมันในร่างกาย (US Navy)</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{res.bodyFatPercent.toFixed(1)}%</div>
              <div className="text-[11px] text-teal-600 mt-0.5">
                เกณฑ์ทั่วไป: {gender === 'male' ? 'นักกีฬา 6–13% / ฟิต 14–17% / ปกติ 18–24%' : 'นักกีฬา 14–20% / ฟิต 21–24% / ปกติ 25–31%'}
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ช่วงน้ำหนักตัวที่เหมาะสม (เกณฑ์ BMI เอเชีย)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
                {res.idealWeightMinKg.toFixed(1)} – {res.idealWeightMaxKg.toFixed(1)} กก.
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                ค่ากึ่งกลางเหมาะสมประมาณ {((res.idealWeightMinKg + res.idealWeightMaxKg) / 2).toFixed(1)} กก.
              </div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
