import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { convertNumberToThaiText } from '../../../utils/thaiNumber';

const EXAMPLES = ['123.45', '101', '21.50', '1,000,001', '2,500,000,000'];

export default function ThaiNumberToWordsTool() {
  const tool = getToolBySlug('thai-number-to-words')!;
  const [input, setInput] = useState<string>('123.45');

  const outcome = useMemo(() => {
    if (!input.trim()) {
      return { data: null, error: null };
    }
    try {
      return { data: convertNumberToThaiText(input), error: null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof Error ? err.message : 'ไม่สามารถแปลงตัวเลขได้',
      };
    }
  }, [input]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="thai-num-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            กรอกตัวเลขที่ต้องการแปลง (รองรับจุดทศนิยมและเครื่องหมายจุลภาค)
          </label>
          <input
            id="thai-num-input"
            type="text"
            inputMode="decimal"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น 123.45 หรือ 1,250,000"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-3 text-lg font-mono-code tabular-nums text-slate-900 dark:text-white focus:outline-2 focus:outline-teal-600"
          />

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">ตัวอย่างด่วน:</span>
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setInput(ex)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-mono-code text-slate-700 dark:text-slate-300 hover:border-teal-500"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>

        <ErrorBox message={outcome.error} />

        {outcome.data && (
          <div className="space-y-4">
            <ResultBox
              title="คำอ่านจำนวนเงินบาทไทย (มาตรฐาน BAHTTEXT สำหรับเช็ค / ใบเสร็จ)"
              value={outcome.data.bahtText}
              copyText={outcome.data.bahtText}
            />
            <ResultBox
              title="คำอ่านตัวเลขทั่วไป (อ่านทศนิยมทีละหลักหลังคำว่าจุด)"
              value={outcome.data.generalText}
              copyText={outcome.data.generalText}
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
