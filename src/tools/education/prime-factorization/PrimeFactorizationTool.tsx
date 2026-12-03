import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { factorizePrime } from '../../../utils/educationUtils';

export default function PrimeFactorizationTool() {
  const tool = getToolBySlug('prime-factorization')!;
  const [value, setValue] = useState<string>('360');

  const num = Number(value);
  let res = null;
  let error: string | null = null;
  try {
    res = factorizePrime(num);
  } catch (err) {
    error = err instanceof Error ? err.message : 'กรุณากรอกจำนวนเต็มตั้งแต่ 2 ขึ้นไป';
  }

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            ป้อนจำนวนเต็มที่ต้องการแยกตัวประกอบ (2 – 10,000,000,000)
          </label>
          <input
            type="number"
            min={2}
            max={10000000000}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 font-mono text-lg tabular-nums"
          />
        </div>

        <ErrorBox message={error} />

        {res && (
          <ResultBox
            title={`ผลการแยกตัวประกอบของ ${Math.trunc(num).toLocaleString('th-TH')}`}
            copyText={`${Math.trunc(num)} = ${res.formatted}`}
          >
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500">รูปเลขยกกำลัง</div>
                <div className="text-2xl sm:text-3xl font-bold text-teal-700 dark:text-teal-400 font-mono mt-1">
                  {res.formatted}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">เขียนในรูปผลคูณทั้งหมด</div>
                  <div className="font-mono text-sm text-slate-900 dark:text-white mt-1">
                    {res.factors.join(' × ')}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">สถานะจำนวนเฉพาะ</div>
                  <div className="text-sm font-semibold mt-1 text-slate-900 dark:text-white">
                    {res.isPrime ? 'เป็นจำนวนเฉพาะ (Prime Number)' : 'เป็นจำนวนประกอบ (Composite Number)'}
                  </div>
                </div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
