import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateLeanBodyMass } from '../../../utils/fitnessUtils';

export default function LeanBodyMassCalculatorTool() {
  const tool = getToolBySlug('lean-body-mass-calculator')!;
  const [weightKg, setWeightKg] = useState(70);
  const [heightCm, setHeightCm] = useState(172);
  const [sex, setSex] = useState<'male' | 'female'>('male');

  const res = useMemo(() => calculateLeanBodyMass(weightKg, heightCm, sex), [weightKg, heightCm, sex]);
  const copyText = `LBM เฉลี่ย = ${res.average} kg (Boer: ${res.boer} kg, Hume: ${res.hume} kg) | คาดการณ์ไขมัน ~${res.bodyFatPctEst}%`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="lbm-w" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              น้ำหนักตัว (กิโลกรัม)
            </label>
            <input
              id="lbm-w"
              type="number"
              min="25"
              max="250"
              step="0.5"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="lbm-h" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ส่วนสูง (เซนติเมตร)
            </label>
            <input
              id="lbm-h"
              type="number"
              min="100"
              max="230"
              value={heightCm}
              onChange={(e) => setHeightCm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="lbm-sex" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เพศ
            </label>
            <select
              id="lbm-sex"
              value={sex}
              onChange={(e) => setSex(e.target.value as 'male' | 'female')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="male">ชาย (Male)</option>
              <option value="female">หญิง (Female)</option>
            </select>
          </div>
        </div>
        <ResultBox title="มวลร่างกายไร้ไขมัน (Lean Body Mass — สูตร Boer & Hume)" copyText={copyText}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
              <div className="text-xs text-teal-800 dark:text-teal-300">ค่าเฉลี่ย LBM</div>
              <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.average} kg</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">สูตร Boer</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{res.boer} kg</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">สูตร Hume</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{res.hume} kg</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">ไขมันสะสมโดยประมาณ</div>
              <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">{res.bodyFatPctEst}%</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
