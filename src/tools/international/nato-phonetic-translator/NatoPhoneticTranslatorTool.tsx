import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { toNatoPhonetic } from '../../../utils/internationalUtils';

export default function NatoPhoneticTranslatorTool() {
  const tool = getToolBySlug('nato-phonetic-translator')!;
  const [input, setInput] = useState('THAI-2026');
  const items = useMemo(() => toNatoPhonetic(input), [input]);
  const copyStr = items.map((x) => `${x.char}:${x.word}`).join(' · ');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="nato-input" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            พิมพ์ข้อความ รหัสจองตั๋ว (PNR) อีเมล หรือทะเบียนภาษาอังกฤษ
          </label>
          <input
            id="nato-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="เช่น BKK9Z"
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 font-mono text-base text-slate-900 dark:text-white"
          />
        </div>
        <ResultBox title="คำสะกดมาตรฐานการบินสากล NATO Phonetic Alphabet" copyText={copyStr}>
          <div className="flex flex-wrap gap-2">
            {items.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 text-center min-w-[78px]">
                <div className="font-mono font-bold text-base text-teal-700 dark:text-teal-400">{item.char}</div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">{item.word}</div>
                <div className="text-[11px] text-slate-500">{item.thai}</div>
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
