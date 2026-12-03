import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { convertNumberBase } from '../../../utils/educationUtils';

export default function NumberBaseConverterTool() {
  const tool = getToolBySlug('number-base-converter')!;
  const [fromBase, setFromBase] = useState<2 | 8 | 10 | 16>(10);
  const [rawValue, setRawValue] = useState<string>('255');

  let converted = null;
  let error: string | null = null;
  try {
    converted = convertNumberBase(rawValue, fromBase);
  } catch (err) {
    error = err instanceof Error ? err.message : 'รูปแบบตัวเลขไม่ถูกต้อง';
  }

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ระบบเลขฐานต้นทาง
            </label>
            <select
              value={fromBase}
              onChange={(e) => setFromBase(Number(e.target.value) as 2 | 8 | 10 | 16)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm font-medium"
            >
              <option value={10}>ฐาน 10 (Decimal)</option>
              <option value={2}>ฐาน 2 (Binary)</option>
              <option value={8}>ฐาน 8 (Octal)</option>
              <option value={16}>ฐาน 16 (Hexadecimal)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ค่าตัวเลข (รองรับ BigInt ขนาดใหญ่ไม่จำกัดบิต)
            </label>
            <input
              type="text"
              value={rawValue}
              onChange={(e) => setRawValue(e.target.value)}
              placeholder="กรอกตัวเลขฐานที่เลือก..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 font-mono text-base"
            />
          </div>
        </div>

        <ErrorBox message={error} />

        {converted && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'ฐาน 2 (Binary)', val: converted.bin },
              { label: 'ฐาน 8 (Octal)', val: converted.oct },
              { label: 'ฐาน 10 (Decimal)', val: converted.dec },
              { label: 'ฐาน 16 (Hexadecimal)', val: converted.hex },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">{row.label}</div>
                  <div className="font-mono text-base sm:text-lg font-bold text-slate-900 dark:text-white break-all mt-1">
                    {row.val}
                  </div>
                </div>
                <CopyButton text={row.val} />
              </div>
            ))}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
