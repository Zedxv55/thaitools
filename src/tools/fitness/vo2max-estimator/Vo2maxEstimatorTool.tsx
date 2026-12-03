import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateCooperVo2Max } from '../../../utils/fitnessUtils';

export default function Vo2maxEstimatorTool() {
  const tool = getToolBySlug('vo2max-estimator')!;
  const [distanceMeters, setDistanceMeters] = useState(2400);

  const res = useMemo(() => calculateCooperVo2Max(distanceMeters), [distanceMeters]);
  const copyText = `Cooper 12-min Run ${distanceMeters} ม. → VO2max = ${res.vo2Max} mL/kg/min (${res.level})`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="max-w-md">
          <label htmlFor="cooper-dist" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            ระยะทางที่วิ่ง/เดินได้ภายใน 12 นาทีเต็ม (เมตร)
          </label>
          <input
            id="cooper-dist"
            type="number"
            min="600"
            max="5000"
            step="50"
            value={distanceMeters}
            onChange={(e) => setDistanceMeters(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            สนามกีฬามาตรฐาน 1 รอบลู่วิ่ง = 400 เมตร ({(distanceMeters / 400).toFixed(1)} รอบ)
          </p>
        </div>
        <ResultBox title="ค่าความฟิตสูงสุดในการใช้ออกซิเจน (VO2max — Cooper Test)" copyText={copyText}>
          <div className="space-y-2">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {res.vo2Max} mL/kg/min
            </div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              ระดับความฟิตหัวใจและปอด: {res.level}
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
