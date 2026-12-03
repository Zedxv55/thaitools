import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { validateThaiNationalId } from '../../../utils/educationUtils';

export default function ThaiIdValidatorTool() {
  const tool = getToolBySlug('thai-id-validator')!;
  const [input, setInput] = useState<string>('1-1007-00123-45-3');

  const res = validateThaiNationalId(input);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
          คำชี้แจง: เครื่องมือนี้ใช้ตรวจสอบรูปแบบตัวเลข 13 หลักตามสูตร Check Digit (Mod-11) ในเบราว์เซอร์ของคุณเท่านั้น ไม่ได้เชื่อมต่อฐานข้อมูลกรมการปกครองและไม่บันทึกเลขบัตรประชาชนใด ๆ
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            กรอกเลขบัตรประจำตัวประชาชน 13 หลัก (มีหรือไม่มีขีด - ก็ได้)
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={17}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น 1-1007-00123-45-3"
            className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono text-lg tracking-wider"
          />
        </div>

        <ResultBox
          title="ผลการตรวจสอบรูปแบบเลขบัตรประชาชน"
          copyText={res.validFormat ? res.formatted : undefined}
        >
          <div className="space-y-4">
            <div
              className={`rounded-xl border p-4 font-semibold ${
                res.validChecksum
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                  : 'border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300'
              }`}
            >
              {res.validChecksum ? '✓ ' : '✕ '}
              {res.message}
            </div>

            {res.validFormat && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">จัดรูปแบบมาตรฐาน</div>
                  <div className="font-mono text-base font-bold text-slate-900 dark:text-white mt-0.5">
                    {res.formatted}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">ความหมายหลักแรก ({res.cleaned[0]})</div>
                  <div className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 mt-0.5">
                    {res.personTypeLabel}
                  </div>
                </div>
              </div>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
