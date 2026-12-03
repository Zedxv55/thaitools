import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateWaistHipRatio } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

export default function WaistHipMetabolicRiskTool() {
  const tool = getToolBySlug('waist-hip-metabolic-risk')!;
  const [waist, setWaist] = useState(84);
  const [hip, setHip] = useState(96);
  const [height, setHeight] = useState(170);
  const [sex, setSex] = useState<'male' | 'female'>('male');

  const res = useMemo(() => calculateWaistHipRatio(waist, hip, height, sex), [waist, hip, height, sex]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="WHO Waist-to-Hip Ratio Cut-offs (ชาย ≥0.90, หญิง ≥0.85) & Ashwell WHtR (<0.50)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="whr-waist" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              รอบเอว (ซม.)
            </label>
            <input
              id="whr-waist"
              type="number"
              min="40"
              max="200"
              step="0.5"
              value={waist}
              onChange={(e) => setWaist(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="whr-hip" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              รอบสะโพก (ซม.)
            </label>
            <input
              id="whr-hip"
              type="number"
              min="40"
              max="220"
              step="0.5"
              value={hip}
              onChange={(e) => setHip(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="whr-height" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ส่วนสูง (ซม.)
            </label>
            <input
              id="whr-height"
              type="number"
              min="100"
              max="230"
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="whr-sex" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เพศ
            </label>
            <select
              id="whr-sex"
              value={sex}
              onChange={(e) => setSex(e.target.value as 'male' | 'female')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="male">ชาย (Male)</option>
              <option value="female">หญิง (Female)</option>
            </select>
          </div>
        </div>
        <ResultBox
          title="ดัชนีไขมันช่องท้องและความเสี่ยงเมตาบอลิก (WHR & WHtR)"
          copyText={`WHR = ${res.whr} (${res.whrRisk}) | WHtR = ${res.whtr} (${res.whtrRisk})`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">สัดส่วนเอวต่อสะโพก (WHR)</div>
              <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{res.whr}</div>
              <p className="text-xs text-slate-700 dark:text-slate-200">{res.whrRisk}</p>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-1">
              <div className="text-xs text-slate-500 dark:text-slate-400">สัดส่วนเอวต่อส่วนสูง (WHtR)</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{res.whtr}</div>
              <p className="text-xs text-slate-700 dark:text-slate-200">{res.whtrRisk}</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
