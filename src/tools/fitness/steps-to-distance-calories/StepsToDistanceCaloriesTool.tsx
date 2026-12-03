import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateStepsMetrics } from '../../../utils/fitnessUtils';

export default function StepsToDistanceCaloriesTool() {
  const tool = getToolBySlug('steps-to-distance-calories')!;
  const [steps, setSteps] = useState(8000);
  const [heightCm, setHeightCm] = useState(168);
  const [weightKg, setWeightKg] = useState(64);

  const res = useMemo(() => calculateStepsMetrics(steps, heightCm, weightKg), [steps, heightCm, weightKg]);
  const copyText = `${steps.toLocaleString()} ก้าว ≈ ${res.distanceKm} กม. | เผาผลาญ ~${res.caloriesKcal} kcal (ใช้เวลาเดินราว ${res.estimatedMinutes} นาที)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="steps-cnt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนก้าวเดิน (Steps)
            </label>
            <input
              id="steps-cnt"
              type="number"
              min="0"
              max="200000"
              step="500"
              value={steps}
              onChange={(e) => setSteps(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="steps-h" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ส่วนสูง (ซม.)
            </label>
            <input
              id="steps-h"
              type="number"
              min="120"
              max="230"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="steps-w" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              น้ำหนักตัว (กก.)
            </label>
            <input
              id="steps-w"
              type="number"
              min="30"
              max="220"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[5000, 8000, 10000, 15000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setSteps(preset)}
              className="px-2.5 py-1 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              {preset.toLocaleString()} ก้าว
            </button>
          ))}
        </div>
        <ResultBox title="ระยะทางและแคลอรีจากจำนวนก้าวเดิน" copyText={copyText}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
              <div className="text-xs text-teal-800 dark:text-teal-300">ระยะทางรวม</div>
              <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.distanceKm} กม.</div>
              <div className="text-xs text-slate-500">ความยาวก้าวเฉลี่ย ~{res.strideMeters} ม.</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">พลังงานที่ใช้</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{res.caloriesKcal} kcal</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">เวลาเดินโดยประมาณ</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">~{res.estimatedMinutes} นาที</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
