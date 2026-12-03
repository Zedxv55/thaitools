import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ToolLayout } from '../../../components/shared';
import { analyzeText } from '../../../utils/textUtils';

const SAMPLE_TEXT = `ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ช่วยให้คุณจัดการเอกสาร รูปภาพ และคำนวณตัวเลขได้สะดวกในเบราว์เซอร์ของคุณเอง

รองรับการนับคำภาษาไทยอย่างแม่นยำด้วย Intl.Segmenter พร้อมสถิติครบถ้วนทั้งจำนวนตัวอักษร บรรทัด ย่อหน้า และเวลาอ่านโดยประมาณ`;

export default function WordCounterTool() {
  const tool = getToolBySlug('word-counter')!;
  const [text, setText] = useState<string>('');

  const stats = useMemo(() => analyzeText(text), [text]);

  const summaryText = `จำนวนคำ: ${stats.words} คำ | ตัวอักษร (รวมเว้นวรรค): ${stats.charactersWithSpaces} | ตัวอักษร (ไม่รวมเว้นวรรค): ${stats.charactersWithoutSpaces} | บรรทัด: ${stats.lines} | ย่อหน้า: ${stats.paragraphs} | เวลาอ่านโดยประมาณ: ${stats.readingTimeMinutes} นาที`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        {/* Stat Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'จำนวนคำ', value: stats.words.toLocaleString('th-TH'), highlight: true },
            { label: 'ตัวอักษร (รวมเว้นวรรค)', value: stats.charactersWithSpaces.toLocaleString('th-TH') },
            { label: 'ตัวอักษร (ไม่รวมเว้นวรรค)', value: stats.charactersWithoutSpaces.toLocaleString('th-TH') },
            { label: 'บรรทัด', value: stats.lines.toLocaleString('th-TH') },
            { label: 'ย่อหน้า', value: stats.paragraphs.toLocaleString('th-TH') },
            { label: 'เวลาอ่าน (นาที)', value: `${stats.readingTimeMinutes} นาที` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
              <p
                className={`mt-1 text-xl font-bold tabular-nums ${
                  stat.highlight ? 'text-teal-700 dark:text-teal-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {/* Textarea */}
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <label htmlFor="word-counter-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
              ข้อความที่ต้องการนับคำ
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setText(SAMPLE_TEXT)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                วางตัวอย่างข้อความ
              </button>
              <CopyButton text={summaryText} label="คัดลอกสรุป" size="sm" disabled={!text} />
              <button
                type="button"
                disabled={!text}
                onClick={() => setText('')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ล้าง</span>
              </button>
            </div>
          </div>

          <textarea
            id="word-counter-input"
            rows={10}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="พิมพ์หรือวางบทความภาษาไทย / ภาษาอังกฤษที่นี่ เพื่อนับคำและตัวอักษรแบบเรียลไทม์..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-4 text-sm sm:text-base leading-relaxed text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-2 focus:outline-teal-600"
          />
        </div>
      </div>
    </ToolLayout>
  );
}
