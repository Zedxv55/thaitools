import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { gcdMany, lcmMany } from '../../../utils/educationUtils';

export default function GcdLcmCalculatorTool() {
  const tool = getToolBySlug('gcd-lcm-calculator')!;
  const [input, setInput] = useState<string>('12, 18, 24');

  const nums = input
    .split(/[\s,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0);

  let gcdVal: number | null = null;
  let lcmVal: number | null = null;
  let error: string | null = null;

  if (nums.length < 2) {
    error = 'กรุณากรอกจำนวนเต็มบวกอย่างน้อย 2 จำนวนคั่นด้วยจุลภาคหรือช่องว่าง';
  } else {
    try {
      gcdVal = gcdMany(nums);
      lcmVal = lcmMany(nums);
    } catch (err) {
      error = err instanceof Error ? err.message : 'ไม่สามารถคำนวณได้';
    }
  }

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            ป้อนจำนวนเต็มบวกที่ต้องการหา ห.ร.ม. และ ค.ร.น. (2 จำนวนขึ้นไป)
          </label>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น 24, 36, 60"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 font-mono text-base"
          />
        </div>

        <ErrorBox message={error} />

        {gcdVal !== null && lcmVal !== null && (
          <ResultBox
            title={`ผลลัพธ์ของชุดตัวเลข (${nums.join(', ')})`}
            copyText={`ห.ร.ม. = ${gcdVal}, ค.ร.น. = ${lcmVal}`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
                <div className="text-xs text-slate-500">หารร่วมมาก (ห.ร.ม. / GCD)</div>
                <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-1">
                  {gcdVal.toLocaleString('th-TH')}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  จำนวนเต็มมากที่สุดที่หารตัวเลขทั้งหมดได้ลงตัว
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-4">
                <div className="text-xs text-slate-500">คูณร่วมน้อย (ค.ร.น. / LCM)</div>
                <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                  {lcmVal.toLocaleString('th-TH')}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  จำนวนเต็มบวกน้อยที่สุดที่ตัวเลขทั้งหมดหารลงตัว
                </p>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
