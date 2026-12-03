import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { applyRegexFindReplace } from '../../../utils/thaiTextAdvanced';

export default function RegexFindReplaceTool() {
  const tool = getToolBySlug('regex-find-replace')!;
  const [input, setInput] = useState('ติดต่อ 081-234-5678 หรือ 089-876-5432 เวลา 09:00 - 18:00 น.');
  const [pattern, setPattern] = useState('0\\d{2}-\\d{3}-(\\d{4})');
  const [replacement, setReplacement] = useState('XXX-XXX-$1');
  const [flagG, setFlagG] = useState(true);
  const [flagI, setFlagI] = useState(false);
  const [flagM, setFlagM] = useState(true);

  const flags = `${flagG ? 'g' : ''}${flagI ? 'i' : ''}${flagM ? 'm' : ''}`;
  const output = useMemo(
    () => applyRegexFindReplace(input, pattern, replacement, flags),
    [input, pattern, replacement, flags],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="regex-find-pattern" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              รูปแบบ Regex ที่ต้องการค้นหา
            </label>
            <input
              id="regex-find-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              placeholder="เช่น \d+ หรือ [A-Z]+"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>
          <div>
            <label htmlFor="regex-replace-with" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ข้อความที่ต้องการแทนที่ (รองรับ $1, $2)
            </label>
            <input
              id="regex-replace-with"
              type="text"
              value={replacement}
              onChange={(e) => setReplacement(e.target.value)}
              placeholder="เช่น XXX หรือ $1"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm text-slate-700 dark:text-slate-300">
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={flagG} onChange={(e) => setFlagG(e.target.checked)} className="accent-teal-600" />
            <span>Global (g) แทนที่ทั้งหมด</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={flagI} onChange={(e) => setFlagI(e.target.checked)} className="accent-teal-600" />
            <span>ไม่สนตัวพิมพ์ใหญ่/เล็ก (i)</span>
          </label>
          <label className="flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" checked={flagM} onChange={(e) => setFlagM(e.target.checked)} className="accent-teal-600" />
            <span>หลายบรรทัด (m)</span>
          </label>
          <span className="ml-auto text-xs font-semibold text-teal-700 dark:text-teal-400">
            พบที่ตรงกัน {output.matchCount.toLocaleString('th-TH')} จุด
          </span>
        </div>

        <ErrorBox message={output.error} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="regex-source-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ข้อความต้นฉบับ
            </label>
            <textarea
              id="regex-source-text"
              rows={7}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <ResultBox title="ผลลัพธ์หลังแทนที่" value={output.result} mono className="h-full" />
        </div>
      </div>
    </ToolLayout>
  );
}
