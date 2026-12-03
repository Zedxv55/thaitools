import React, { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ToolLayout } from '../../../components/shared';

const PRESETS = [
  { label: 'เบอร์มือถือไทย (06/08/09)', pattern: '0[689]\\d-?\\d{3}-?\\d{4}', sample: 'ติดต่อ 081-234-5678 หรือ 0958765432 (ไม่รวม 02-123-4567)' },
  { label: 'เลขบัตรประชาชน 13 หลัก', pattern: '\\b\\d{13}\\b', sample: 'รหัสอ้างอิง 1100500123456 และ 3100900654321' },
  { label: 'อีเมล (Email)', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', sample: 'ส่งมาที่ zeetosit@gmail.com หรือ support@thaitools.local' },
  { label: 'ลิงก์ URL (http/https)', pattern: 'https?://[^\\s]+', sample: 'ดูข้อมูลที่ https://thaitools.example.com/tools และ http://example.org' },
];

export default function RegexTesterTool() {
  const tool = getToolBySlug('regex-tester')!;
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [flags, setFlags] = useState('g');
  const [text, setText] = useState(PRESETS[0].sample);

  const analysis = useMemo(() => {
    if (!pattern) return { matches: [] as RegExpExecArray[], error: null, segments: [{ text, matched: false }] };
    try {
      const safeFlags = flags.includes('g') ? flags : `${flags}g`;
      const re = new RegExp(pattern, safeFlags);
      const matches: RegExpExecArray[] = [];
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) !== null) {
        matches.push(m);
        if (m[0] === '') re.lastIndex++;
        if (matches.length >= 200) break;
      }

      const segments: Array<{ text: string; matched: boolean }> = [];
      let lastIndex = 0;
      for (const match of matches) {
        if (match.index > lastIndex) {
          segments.push({ text: text.slice(lastIndex, match.index), matched: false });
        }
        segments.push({ text: match[0], matched: true });
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < text.length) {
        segments.push({ text: text.slice(lastIndex), matched: false });
      }
      return { matches, error: null, segments };
    } catch (err) {
      return {
        matches: [] as RegExpExecArray[],
        error: err instanceof Error ? `Regex ไม่ถูกต้อง: ${err.message}` : 'Regex ไม่ถูกต้อง',
        segments: [{ text, matched: false }],
      };
    }
  }, [pattern, flags, text]);

  const toggleFlag = (f: string) => {
    setFlags((prev) => (prev.includes(f) ? prev.replace(f, '') : `${prev}${f}`));
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setPattern(p.pattern);
                setText(p.sample);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              ตัวอย่าง: {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
          <div>
            <label htmlFor="regex-test-pattern" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Regular Expression
            </label>
            <input
              id="regex-test-pattern"
              type="text"
              value={pattern}
              onChange={(e) => setPattern(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm"
            />
          </div>
          <div className="flex items-center gap-2 pb-1">
            {(['g', 'i', 'm', 'u'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => toggleFlag(f)}
                className={`rounded-lg border px-3 py-1.5 font-mono-code text-xs font-bold ${
                  flags.includes(f)
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <ErrorBox message={analysis.error} />

        <div>
          <label htmlFor="regex-test-string" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            ข้อความทดสอบ
          </label>
          <textarea
            id="regex-test-string"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm"
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">ไฮไลต์จุดที่ตรงกับแพตเทิร์น</h3>
            <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">
              พบ {analysis.matches.length} รายการ
            </span>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 font-mono-code text-sm whitespace-pre-wrap break-words leading-relaxed">
            {analysis.segments.map((seg, i) =>
              seg.matched ? (
                <mark key={i} className="rounded bg-amber-200 dark:bg-amber-700/60 px-0.5 text-slate-950 dark:text-white">
                  {seg.text || '(empty)'}
                </mark>
              ) : (
                <React.Fragment key={i}>{seg.text}</React.Fragment>
              ),
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
