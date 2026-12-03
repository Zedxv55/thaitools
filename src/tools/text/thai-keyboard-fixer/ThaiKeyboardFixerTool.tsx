import { useMemo, useState } from 'react';
import { ArrowLeftRight, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { fixThaiKeyboardLayout } from '../../../utils/thaiTextAdvanced';

export default function ThaiKeyboardFixerTool() {
  const tool = getToolBySlug('thai-keyboard-fixer')!;
  const [input, setInput] = useState('l;ylfuot8iy[ dko0hk;dyoc]h;');
  const [direction, setDirection] = useState<'auto' | 'en-to-th' | 'th-to-en'>('auto');

  const fixed = useMemo(() => fixThaiKeyboardLayout(input, direction), [input, direction]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="ทิศทางการแปลงแป้นพิมพ์">
            {[
              { id: 'auto', label: 'ตรวจจับอัตโนมัติ (Auto)' },
              { id: 'en-to-th', label: 'อังกฤษ → ไทย (ลืมเปลี่ยนเป็นไทย)' },
              { id: 'th-to-en', label: 'ไทย → อังกฤษ (ลืมเปลี่ยนเป็นอังกฤษ)' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDirection(opt.id as 'auto' | 'en-to-th' | 'th-to-en')}
                className={`rounded-lg border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                  direction === opt.id
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(fixed)}
              disabled={!fixed}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
              <span>สลับข้อความ</span>
            </button>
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
        </div>

        <div>
          <label htmlFor="kbd-fixer-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ข้อความที่พิมพ์ผิดเพราะลืมสลับภาษา (ผังเกษมณี QWERTY ↔ เกษมณี)
          </label>
          <textarea
            id="kbd-fixer-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น l;ylfu หรือ ้ำสสน..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ResultBox
          title="ข้อความที่แก้ไขแล้ว"
          value={fixed}
          actions={<CopyButton text={fixed} label="คัดลอกข้อความที่แก้แล้ว" size="sm" disabled={!fixed} />}
        />
      </div>
    </ToolLayout>
  );
}
