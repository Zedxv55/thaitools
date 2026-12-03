import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateEgfrCkdEpi2021 } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function EgfrKidneyCalculatorTool() {
  const tool = getToolBySlug('egfr-kidney-calculator')!;
  const [creatinine, setCreatinine] = useState(0.95);
  const [age, setAge] = useState(42);
  const [sex, setSex] = useState<'male' | 'female'>('male');
  const res = useMemo(() => calculateEgfrCkdEpi2021({ creatinineMgDl: creatinine, ageYears: age, sex }), [creatinine, age, sex]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="CKD-EPI 2021 Race-Free Creatinine Equation (Inker et al., NEJM 2021)" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="scr-val" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Serum Creatinine (mg/dL)</label>
            <input id="scr-val" type="number" step="0.05" min="0.1" max="20" value={creatinine} onChange={(e) => setCreatinine(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="egfr-age" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">อายุผู้ใหญ่ (18–120 ปี)</label>
            <input id="egfr-age" type="number" min="18" max="120" value={age} onChange={(e) => setAge(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="egfr-sex" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เพศ</label>
            <select id="egfr-sex" value={sex} onChange={(e) => setSex(e.target.value as 'male' | 'female')} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              <option value="male">ชาย (Male)</option>
              <option value="female">หญิง (Female)</option>
            </select>
          </div>
        </div>
        <ResultBox
          title={`ค่าอัตราการกรองของไตโดยประมาณ (eGFR) — ระยะ ${res.stage}`}
          copyText={`eGFR = ${res.egfr} mL/min/1.73 m² (Stage ${res.stage}: ${res.description})`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.egfr} mL/min/1.73 m²</div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{res.description}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
