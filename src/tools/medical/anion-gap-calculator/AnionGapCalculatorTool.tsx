import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateAnionGap } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function AnionGapCalculatorTool() {
  const tool = getToolBySlug('anion-gap-calculator')!;
  const [na, setNa] = useState(140);
  const [cl, setCl] = useState(104);
  const [hco3, setHco3] = useState(24);
  const [albumin, setAlbumin] = useState(4.0);
  const res = useMemo(() => calculateAnionGap({ na, cl, hco3, albuminGDl: albumin }), [na, cl, hco3, albumin]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="Serum Anion Gap = Na⁺ − (Cl⁻ + HCO₃⁻) & Figge Albumin Correction" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Sodium Na⁺ (mEq/L)</label>
            <input type="number" value={na} onChange={(e) => setNa(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Chloride Cl⁻ (mEq/L)</label>
            <input type="number" value={cl} onChange={(e) => setCl(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Bicarbonate HCO₃⁻</label>
            <input type="number" value={hco3} onChange={(e) => setHco3(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-200 mb-1">Albumin (g/dL)</label>
            <input type="number" step="0.1" value={albumin} onChange={(e) => setAlbumin(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ค่า Anion Gap (ปรับแก้อัลบูมินแล้ว)"
          copyText={`Albumin-corrected Anion Gap = ${res.albuminCorrectedGap} mEq/L | Raw = ${res.anionGap} mEq/L`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.albuminCorrectedGap} mEq/L</div>
            <p className="text-sm text-slate-600 dark:text-slate-300">ค่าดิบ (Uncorrected) = {res.anionGap} mEq/L · {res.interpretation}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
