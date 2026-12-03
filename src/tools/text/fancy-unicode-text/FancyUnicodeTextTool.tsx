import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ToolLayout } from '../../../components/shared';
import { convertFancyUnicode } from '../../../utils/thaiTextAdvanced';

export default function FancyUnicodeTextTool() {
  const tool = getToolBySlug('fancy-unicode-text')!;
  const [text, setText] = useState('ThaiTools 2026');

  const styles = useMemo(() => convertFancyUnicode(text || 'ThaiTools'), [text]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="fancy-text-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            พิมพ์ข้อความ (ภาษาอังกฤษแปลงเป็นอักษรพิเศษ Unicode ได้ทันที · ภาษาไทยรองรับกรอบตกแต่ง)
          </label>
          <input
            id="fancy-text-input"
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="เช่น Your Brand Name หรือ ชื่อร้านของคุณ"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {styles.map((style) => (
            <div
              key={style.id}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
            >
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">{style.label}</p>
                <p className="mt-1 text-base sm:text-lg text-slate-900 dark:text-white break-words">{style.text}</p>
              </div>
              <CopyButton text={style.text} size="sm" />
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
