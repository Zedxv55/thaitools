import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateParklandBurnFluid } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function ParklandBurnFluidCalculatorTool() {
  const tool = getToolBySlug('parkland-burn-fluid-calculator')!;
  const [weight, setWeight] = useState(65);
  const [tbsa, setTbsa] = useState(25);
  const res = useMemo(() => calculateParklandBurnFluid(weight, tbsa), [weight, tbsa]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="Parkland Formula (Baxter & Shires): 4 mL × kg × %TBSA (2nd–3rd degree burn reference)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">น้ำหนักผู้ป่วย (กิโลกรัม)</label>
            <input type="number" min="20" max="250" value={weight} onChange={(e) => setWeight(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">พื้นที่ผิวแผลไหม้ %TBSA</label>
            <input type="number" min="1" max="100" value={tbsa} onChange={(e) => setTbsa(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ปริมาตรสารน้ำอ้างอิงรวม 24 ชั่วโมงแรก"
          copyText={`Parkland Total 24h = ${res.total24hMl} mL (8hแรก ${res.first8hMl} mL @ ${res.first8hRateMlPerHr} mL/hr)`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.total24hMl.toLocaleString()} mL</div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              8 ชม. แรกนับจากเวลาบาดเจ็บ: {res.first8hMl.toLocaleString()} mL ({res.first8hRateMlPerHr} mL/ชม.) · 16 ชม. ถัดไป: {res.next16hMl.toLocaleString()} mL ({res.next16hRateMlPerHr} mL/ชม.)
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
