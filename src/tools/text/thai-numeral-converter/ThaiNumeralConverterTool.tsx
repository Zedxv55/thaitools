import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { convertThaiNumerals } from '../../../utils/thaiTextAdvanced';

export default function ThaiNumeralConverterTool() {
  const tool = getToolBySlug('thai-numeral-converter')!;
  const [input, setInput] = useState('หนังสือที่ นร 0402/2569 ลงวันที่ 15 มีนาคม 2569 งบประมาณ 125,000 บาท');
  const [mode, setMode] = useState<'thai' | 'arabic'>('thai');

  const output = useMemo(() => convertThaiNumerals(input, mode), [input, mode]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('thai')}
              className={`rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                mode === 'thai'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              อารบิก (0–9) → เลขไทย (๐–๙)
            </button>
            <button
              type="button"
              onClick={() => setMode('arabic')}
              className={`rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
                mode === 'arabic'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              เลขไทย (๐–๙) → อารบิก (0–9)
            </button>
          </div>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>ล้าง</span>
          </button>
        </div>

        <div>
          <label htmlFor="thai-numeral-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ข้อความต้นฉบับ (คงอักขระอื่นและเครื่องหมายวรรคตอนไว้ทั้งหมด)
          </label>
          <textarea
            id="thai-numeral-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="วางข้อความหนังสือราชการหรือเอกสารที่ต้องการเปลี่ยนรูปแบบตัวเลข..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ResultBox
          title={mode === 'thai' ? 'ผลลัพธ์เป็นเลขไทย (เหมาะสำหรับหนังสือราชการ)' : 'ผลลัพธ์เป็นเลขอารบิก'}
          value={output}
        />
      </div>
    </ToolLayout>
  );
}
