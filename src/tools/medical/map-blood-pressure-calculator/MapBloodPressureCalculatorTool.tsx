import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateMap } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function MapBloodPressureCalculatorTool() {
  const tool = getToolBySlug('map-blood-pressure-calculator')!;
  const [sbp, setSbp] = useState(120);
  const [dbp, setDbp] = useState(80);
  const result = useMemo(() => calculateMap(sbp, dbp), [sbp, dbp]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="MAP = (SBP + 2 × DBP) / 3 · AHA/ACC & WHO Adult Blood Pressure Reference" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bp-sbp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ความดันตัวบน SBP (mmHg)
            </label>
            <input id="bp-sbp" type="number" min={40} max={260} value={sbp} onChange={(e) => setSbp(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base font-mono text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="bp-dbp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ความดันตัวล่าง DBP (mmHg)
            </label>
            <input id="bp-dbp" type="number" min={20} max={180} value={dbp} onChange={(e) => setDbp(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-base font-mono text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ผลการคำนวณค่าความดันเฉลี่ยหลอดเลือดแดง (MAP)"
          copyText={`MAP = ${result.map} mmHg | Pulse Pressure = ${result.pulsePressure} mmHg | ${result.bpCategory}`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{result.map} mmHg</div>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Pulse Pressure = {result.pulsePressure} mmHg · {result.bpCategory}
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
