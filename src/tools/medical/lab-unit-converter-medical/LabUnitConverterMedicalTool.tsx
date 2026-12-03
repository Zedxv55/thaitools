import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { CLINICAL_LAB_CONVERSIONS, convertClinicalLabValue } from '../../../utils/medicalUtils';
import { MedicalDisclaimer } from '../MedicalDisclaimer';

type LabTestId = (typeof CLINICAL_LAB_CONVERSIONS)[number]['id'];

export default function LabUnitConverterMedicalTool() {
  const tool = getToolBySlug('lab-unit-converter-medical')!;
  const [testId, setTestId] = useState<LabTestId>('glucose');
  const [value, setValue] = useState(100);
  const [direction, setDirection] = useState<'conv-to-si' | 'si-to-conv'>('conv-to-si');

  const meta = useMemo(
    () => CLINICAL_LAB_CONVERSIONS.find((c) => c.id === testId) ?? CLINICAL_LAB_CONVERSIONS[0],
    [testId],
  );
  const converted = useMemo(
    () => convertClinicalLabValue(testId, value, direction),
    [testId, value, direction],
  );

  const fromUnit = direction === 'conv-to-si' ? meta.convUnit : meta.siUnit;
  const toUnit = direction === 'conv-to-si' ? meta.siUnit : meta.convUnit;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <MedicalDisclaimer source="SI Conversion Factors — AMA Manual of Style & Standard Clinical Chemistry References" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="lab-test" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              รายการตรวจทางห้องปฏิบัติการ
            </label>
            <select
              id="lab-test"
              value={testId}
              onChange={(e) => setTestId(e.target.value as LabTestId)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {CLINICAL_LAB_CONVERSIONS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="lab-dir" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ทิศทางการแปลง
            </label>
            <select
              id="lab-dir"
              value={direction}
              onChange={(e) => setDirection(e.target.value as 'conv-to-si' | 'si-to-conv')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="conv-to-si">
                {meta.convUnit} → {meta.siUnit} (Conventional → SI)
              </option>
              <option value="si-to-conv">
                {meta.siUnit} → {meta.convUnit} (SI → Conventional)
              </option>
            </select>
          </div>
          <div>
            <label htmlFor="lab-val" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ค่าที่ตรวจวัด ({fromUnit})
            </label>
            <input
              id="lab-val"
              type="number"
              min="0"
              step="0.01"
              value={value}
              onChange={(e) => setValue(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <ResultBox
          title={`ผลลัพธ์การแปลงหน่วย — ${meta.label}`}
          copyText={`${meta.label}: ${value} ${fromUnit} = ${converted} ${toUnit}`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {converted} {toUnit}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              ตัวคูณแปลงค่า: 1 {meta.convUnit} = {meta.factorToSi} {meta.siUnit}
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
