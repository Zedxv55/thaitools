import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { generateThaiLorem } from '../../../utils/thaiTextAdvanced';

export default function ThaiLoremIpsumTool() {
  const tool = getToolBySlug('thai-lorem-ipsum')!;
  const [paragraphs, setParagraphs] = useState(3);
  const [sentencesPerParagraph, setSentencesPerParagraph] = useState(3);
  const [includeHtmlTags, setIncludeHtmlTags] = useState(false);

  const generated = useMemo(() => {
    const raw = generateThaiLorem(paragraphs, sentencesPerParagraph);
    if (!includeHtmlTags) return raw;
    return raw
      .split('\n\n')
      .map((p) => `<p>${p}</p>`)
      .join('\n');
  }, [paragraphs, sentencesPerParagraph, includeHtmlTags]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <div>
            <label htmlFor="lorem-p" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              จำนวนย่อหน้า ({paragraphs} ย่อหน้า)
            </label>
            <input
              id="lorem-p"
              type="range"
              min={1}
              max={12}
              value={paragraphs}
              onChange={(e) => setParagraphs(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
          <div>
            <label htmlFor="lorem-s" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              จำนวนประโยคต่อย่อหน้า ({sentencesPerParagraph} ประโยค)
            </label>
            <input
              id="lorem-s"
              type="range"
              min={1}
              max={8}
              value={sentencesPerParagraph}
              onChange={(e) => setSentencesPerParagraph(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer self-center">
            <input
              type="checkbox"
              checked={includeHtmlTags}
              onChange={(e) => setIncludeHtmlTags(e.target.checked)}
              className="rounded accent-teal-600"
            />
            <span>ครอบด้วยแท็ก &lt;p&gt;...&lt;/p&gt; สำหรับ HTML</span>
          </label>
        </div>

        <ResultBox
          title={`ข้อความจำลองภาษาไทย (${Array.from(generated).length.toLocaleString('th-TH')} ตัวอักษร)`}
          value={generated}
          mono={includeHtmlTags}
        />
      </div>
    </ToolLayout>
  );
}
