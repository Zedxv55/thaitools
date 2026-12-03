import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { hba1cToEag } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function Hba1cEagConverterTool() {
  const tool = getToolBySlug('hba1c-eag-converter')!;
  const [hba1c, setHba1c] = useState(5.8);
  const res = useMemo(() => hba1cToEag(hba1c), [hba1c]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="ADAG Study Formula — American Diabetes Association (ADA): eAG = 28.7 × HbA1c - 46.7" />
        <div className="max-w-sm">
          <label htmlFor="hba1c-val" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            ค่าน้ำตาลสะสม HbA1c (%)
          </label>
          <input
            id="hba1c-val"
            type="number"
            min="3"
            max="20"
            step="0.1"
            value={hba1c}
            onChange={(e) => setHba1c(Number(e.target.value))}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
          />
          <div className="flex flex-wrap gap-2 mt-2">
            {[5.4, 5.9, 6.5, 7.5, 9.0].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setHba1c(preset)}
                className="px-2.5 py-1 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>
        <ResultBox
          title="ระดับน้ำตาลเฉลี่ยสะสม (Estimated Average Glucose)"
          copyText={`HbA1c ${hba1c}% = eAG ${res.eagMgDl} mg/dL (${res.eagMmolL} mmol/L) — ${res.status}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">ค่า eAG (หน่วยไทย mg/dL)</div>
              <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
                {res.eagMgDl} mg/dL
              </div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500 dark:text-slate-400">ค่า eAG (หน่วยสากล mmol/L)</div>
              <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                {res.eagMmolL} mmol/L
              </div>
            </div>
          </div>
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mt-3">{res.status}</p>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
