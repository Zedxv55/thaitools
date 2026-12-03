import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculatePackYears } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function SmokingPackYearsCalculatorTool() {
  const tool = getToolBySlug('smoking-pack-years-calculator')!;
  const [cigsPerDay, setCigsPerDay] = useState(10);
  const [years, setYears] = useState(12);
  const res = useMemo(() => calculatePackYears(cigsPerDay, years), [cigsPerDay, years]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="USPSTF / Standard Clinical Smoking History Formula: Pack-Years = (มวน/วัน ÷ 20) × จำนวนปีที่สูบ" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cigs-day" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนบุหรี่ที่สูบเฉลี่ย (มวน/วัน)
            </label>
            <input
              id="cigs-day"
              type="number"
              min="0"
              max="120"
              value={cigsPerDay}
              onChange={(e) => setCigsPerDay(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="smoke-years" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระยะเวลาที่สูบรวม (ปี)
            </label>
            <input
              id="smoke-years"
              type="number"
              min="0"
              max="90"
              step="0.5"
              value={years}
              onChange={(e) => setYears(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <ResultBox
          title="ค่าสะสมการสูบบุหรี่ (Smoking Pack-Years)"
          copyText={`Pack-Years = ${res.packYears} (${cigsPerDay} มวน/วัน × ${years} ปี) — ${res.riskNote}`}
        >
          <div className="space-y-2">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {res.packYears} Pack-Years
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">{res.riskNote}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              เทียบเท่าการสูบบุหรี่เฉลี่ย {(cigsPerDay / 20).toFixed(2)} ซองต่อวัน (1 ซอง = 20 มวน)
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
