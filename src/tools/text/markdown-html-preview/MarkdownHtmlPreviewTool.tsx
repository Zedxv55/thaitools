import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, DownloadButton, ErrorBox, ToolLayout } from '../../../components/shared';

const SAMPLE_MD = `# คู่มือการใช้งาน Markdown ภาษาไทย

ยินดีต้อนรับสู่ **ThaiTools** เครื่องมือแปลง Markdown เป็น HTML ที่ประมวลผลและคัดกรองความปลอดภัยด้วย \`DOMPurify\` ในเบราว์เซอร์ 100%

## จุดเด่นสำคัญ
- รองรับหัวข้อ ตาราง และโค้ดบล็อก
- พรีวิวหน้าตา HTML ทันทีแบบเรียลไทม์
- คัดลอกโค้ด HTML หรือดาวน์โหลดเป็นไฟล์ \`.html\` ได้ทันที

> หมายเหตุ: ข้อมูลทั้งหมดทำงานบนเครื่องของคุณ ไม่มีส่งออกภายนอก`;

export default function MarkdownHtmlPreviewTool() {
  const tool = getToolBySlug('markdown-html-preview')!;
  const [markdown, setMarkdown] = useState(SAMPLE_MD);
  const [sanitizedHtml, setSanitizedHtml] = useState('');
  const [tab, setTab] = useState<'preview' | 'html'>('preview');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const [{ marked }, domPurifyMod] = await Promise.all([import('marked'), import('dompurify')]);
        const DOMPurify = domPurifyMod.default;
        const parsed = await marked.parse(markdown);
        const clean = DOMPurify.sanitize(typeof parsed === 'string' ? parsed : String(parsed));
        if (active) {
          setSanitizedHtml(clean);
          setError(null);
        }
      } catch {
        if (active) setError('ไม่สามารถแปลง Markdown เป็น HTML ได้');
      }
    })();
    return () => {
      active = false;
    };
  }, [markdown]);

  const htmlBlob = sanitizedHtml
    ? new Blob([`<!doctype html><html lang="th"><head><meta charset="utf-8"><title>Markdown Export</title></head><body>${sanitizedHtml}</body></html>`], {
        type: 'text/html;charset=utf-8',
      })
    : null;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('preview')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                tab === 'preview'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              พรีวิวเอกสาร
            </button>
            <button
              type="button"
              onClick={() => setTab('html')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                tab === 'html'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              โค้ด HTML
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <CopyButton text={sanitizedHtml} label="คัดลอก HTML" size="sm" disabled={!sanitizedHtml} />
            <DownloadButton blob={htmlBlob} filename="markdown-export.html" label="ดาวน์โหลด .html" />
          </div>
        </div>

        <ErrorBox message={error} />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="md-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ข้อความ Markdown
            </label>
            <textarea
              id="md-input"
              rows={12}
              value={markdown}
              onChange={(e) => setMarkdown(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              {tab === 'preview' ? 'ผลลัพธ์พรีวิว (Sanitized HTML)' : 'ซอร์สโค้ด HTML ที่ผ่านการกรองแล้ว'}
            </p>
            {tab === 'preview' ? (
              <div
                className="min-h-[300px] rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 text-sm sm:text-base leading-relaxed text-slate-800 dark:text-slate-200 space-y-3 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:text-xl [&_h2]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-teal-500 [&_blockquote]:pl-3 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-slate-100 [&_code]:dark:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-slate-900 [&_pre]:p-3 [&_pre]:text-slate-100"
                dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
              />
            ) : (
              <pre className="min-h-[300px] overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 font-mono-code text-xs sm:text-sm text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                {sanitizedHtml || '—'}
              </pre>
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
