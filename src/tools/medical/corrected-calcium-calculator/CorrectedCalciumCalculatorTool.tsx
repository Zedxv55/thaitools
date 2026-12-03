import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateCorrectedCalcium } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function CorrectedCalciumCalculatorTool() {
  const tool = getToolBySlug('corrected-calcium-calculator')!;
  const [measuredCa, setMeasuredCa] = useState(8.2);
  const [albumin, setAlbumin] = useState(2.5);
  const res = useMemo(() => calculateCorrectedCalcium(measuredCa, albumin), [measuredCa, albumin]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="Payne Formula: Corrected Ca = Measured Ca + 0.8 × (4.0 − Albumin)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ca-val" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Serum Calcium ที่วัดได้ (mg/dL)</label>
            <input id="ca-val" type="number" step="0.1" min="2" max="20" value={measuredCa} onChange={(e) => setMeasuredCa(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="alb-val" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Serum Albumin (g/dL)</label>
            <input id="alb-val" type="number" step="0.1" min="0.5" max="6.5" value={albumin} onChange={(e) => setAlbumin(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ค่าแคลเซียมปรับแก้ตามอัลบูมิน (Corrected Calcium)"
          copyText={`Corrected Calcium = ${res.correctedMgDl} mg/dL (${res.correctedMmolL} mmol/L)`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.correctedMgDl} mg/dL</div>
            <p className="text-sm text-slate-600 dark:text-slate-300">เทียบเท่า {res.correctedMmolL} mmol/L (ช่วงอ้างอิงทั่วไป ~8.5–10.5 mg/dL)</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
