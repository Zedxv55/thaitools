import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateOneRepMax } from '../../../utils/fitnessUtils';

export default function OneRepMaxCalculatorTool() {
  const tool = getToolBySlug('one-rep-max-calculator')!;
  const [weightKg, setWeightKg] = useState(80);
  const [reps, setReps] = useState(5);

  const res = useMemo(() => calculateOneRepMax(weightKg, reps), [weightKg, reps]);
  const copyText = `1RM เฉลี่ย = ${res.average} kg (Epley: ${res.epley} kg, Brzycki: ${res.brzycki} kg)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="orm-weight" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              น้ำหนักที่ยกได้ (กิโลกรัม)
            </label>
            <input
              id="orm-weight"
              type="number"
              min="1"
              max="500"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="orm-reps" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนครั้งที่ยกได้ติดกัน (1–30 Reps)
            </label>
            <input
              id="orm-reps"
              type="number"
              min="1"
              max="30"
              value={reps}
              onChange={(e) => setReps(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <ResultBox title="ค่าประมาณแรงยกสูงสุด 1 ครั้ง (Estimated 1RM)" copyText={copyText}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
                <div className="text-xs text-teal-800 dark:text-teal-300">ค่าเฉลี่ย 1RM แนะนำ</div>
                <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.average} kg</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">สูตร Epley</div>
                <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{res.epley} kg</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">สูตร Brzycki</div>
                <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{res.brzycki} kg</div>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
                ตารางจัดน้ำหนักฝึกตามเปอร์เซ็นต์ %1RM
              </h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {res.percentages.map((p) => (
                  <div key={p.pct} className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 text-center bg-white dark:bg-slate-900">
                    <div className="text-xs text-slate-500">{p.pct}%</div>
                    <div className="font-mono font-bold text-sm text-slate-900 dark:text-white tabular-nums">
                      {p.weight} kg
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
