import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateFluidMaintenance421 } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function FluidMaintenanceCalculatorTool() {
  const tool = getToolBySlug('fluid-maintenance-calculator')!;
  const [weightKg, setWeightKg] = useState(60);
  const res = useMemo(() => calculateFluidMaintenance421(weightKg), [weightKg]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="Holliday-Segar 4-2-1 Baseline Fluid Maintenance Reference Formula" />
        <div className="max-w-sm">
          <label htmlFor="fluid-weight" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            น้ำหนักตัว (กิโลกรัม)
          </label>
          <input
            id="fluid-weight"
            type="number"
            min="10"
            max="250"
            step="0.5"
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
          />
        </div>
        <ResultBox
          title="อัตราให้สารน้ำพื้นฐานโดยประมาณ (สูตร 4-2-1)"
          copyText={`น้ำหนัก ${weightKg} kg → ${res.hourlyMl} mL/hr (${res.dailyMl} mL/24 hr)`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">อัตราต่อชั่วโมง (Hourly Rate)</div>
              <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
                {res.hourlyMl.toLocaleString()} mL/hr
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">ปริมาณรวมต่อ 24 ชั่วโมง</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {res.dailyMl.toLocaleString()} mL/วัน
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-300 mt-3">
            สูตรอ้างอิง: 4 mL/kg สำหรับ 10 กก. แรก + 2 mL/kg สำหรับ 10 กก. ถัดไป + 1 mL/kg สำหรับน้ำหนักส่วนที่เกิน 20 กก.
          </p>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
