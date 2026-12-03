import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { segmentThaiWords } from '../../../utils/thaiTextAdvanced';

const DELIMITERS = [
  { id: 'pipe', label: 'ขีดคั่น ( | )', value: ' | ' },
  { id: 'slash', label: 'ทับ ( / )', value: '/' },
  { id: 'space', label: 'เว้นวรรค ( )', value: ' ' },
  { id: 'zwsp', label: 'Zero-Width Space (สำหรับ CSS)', value: '\u200B' },
  { id: 'newline', label: 'ขึ้นบรรทัดใหม่ (\\n)', value: '\n' },
] as const;

export default function ThaiWordSplitterTool() {
  const tool = getToolBySlug('thai-word-splitter')!;
  const [input, setInput] = useState(
    'ระบบตัดคำภาษาไทยอัตโนมัติในเบราว์เซอร์ช่วยให้จัดหน้าเอกสารและวิเคราะห์คีย์เวิร์ดได้อย่างแม่นยำ',
  );
  const [delimiter, setDelimiter] = useState<string>(' | ');

  const words = useMemo(() => segmentThaiWords(input), [input]);
  const output = useMemo(() => words.join(delimiter), [words, delimiter]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="splitter-delim" className="text-sm font-medium text-slate-700 dark:text-slate-300">
              ตัวคั่นคำ:
            </label>
            <select
              id="splitter-delim"
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
            >
              {DELIMITERS.map((d) => (
                <option key={d.id} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setInput('ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ช่วยจัดการข้อความ เอกสาร และไฟล์ภาพได้ทันทีโดยไม่ต้องติดตั้งโปรแกรม')
              }
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              วางข้อความตัวอย่าง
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
          <label htmlFor="word-split-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ข้อความภาษาไทยที่ต้องการตัดคำ
          </label>
          <textarea
            id="word-split-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="พิมพ์หรือวางประโยคภาษาไทยที่ติดกัน..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ResultBox
          title={`ผลลัพธ์การตัดคำ (${words.length.toLocaleString('th-TH')} คำ)`}
          value={output}
          actions={<CopyButton text={words.join('\n')} label="คัดลอกทีละบรรทัด" size="sm" disabled={!words.length} />}
        />

        {words.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
              แสดงผลแบบแท็กคำ ({words.length} คำ):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {words.slice(0, 120).map((w, idx) => (
                <span
                  key={`${w}-${idx}`}
                  className="inline-block rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                >
                  {w}
                </span>
              ))}
              {words.length > 120 && (
                <span className="text-xs text-slate-500 self-center">...และอีก {words.length - 120} คำ</span>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
