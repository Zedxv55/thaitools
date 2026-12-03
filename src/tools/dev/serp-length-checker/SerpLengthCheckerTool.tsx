import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';
import { estimateSerpPixelWidth } from '../../../utils/seoWebUtils';

export default function SerpLengthCheckerTool() {
  const tool = getToolBySlug('serp-length-checker')!;
  const [title, setTitle] = useState('คำนวณภาษีเงินได้ 2569 อัปเดตล่าสุด ฟรี | ThaiTools');
  const [desc, setDesc] = useState(
    'โปรแกรมคำนวณภาษีบุคคลธรรมดา ภ.ง.ด.90/91 และลดหย่อนภาษีปี 2569 ใช้งานฟรีบนเว็บ ไม่เก็บข้อมูลส่วนตัว คำนวณไวทันที',
  );
  const [url, setUrl] = useState('https://thaitools.example.com/tools/personal-income-tax-thai');

  const titlePx = useMemo(() => estimateSerpPixelWidth(title, 20), [title]);
  const descPx = useMemo(() => estimateSerpPixelWidth(desc, 14), [desc]);
  const titleChars = Array.from(title).length;
  const descChars = Array.from(desc).length;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="space-y-4">
          <div>
            <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <label htmlFor="serp-title" className="font-medium text-slate-700 dark:text-slate-300">
                SEO Title (แนะนำไม่เกิน 580 px / ~60 ตัวอักษร)
              </label>
              <span className={`font-semibold tabular-nums ${titlePx > 580 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {titleChars} ตัวอักษร · ~{titlePx} / 580 px
              </span>
            </div>
            <input
              id="serp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <div className="flex flex-wrap justify-between gap-2 text-xs sm:text-sm mb-1.5">
              <label htmlFor="serp-desc" className="font-medium text-slate-700 dark:text-slate-300">
                Meta Description (แนะนำไม่เกิน 920 px / ~155 ตัวอักษร)
              </label>
              <span className={`font-semibold tabular-nums ${descPx > 920 ? 'text-rose-600' : 'text-emerald-600'}`}>
                {descChars} ตัวอักษร · ~{descPx} / 920 px
              </span>
            </div>
            <textarea
              id="serp-desc"
              rows={3}
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="serp-url" className="block text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              URL ของหน้าเว็บ
            </label>
            <input
              id="serp-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        {/* Google SERP Preview */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 p-5 max-w-2xl">
          <p className="text-[11px] uppercase tracking-wider text-slate-400 mb-3">จำลองผลลัพธ์บน Google Search (Desktop)</p>
          <p className="text-xs text-slate-600 dark:text-slate-400 truncate">{url}</p>
          <p className="mt-1 text-lg sm:text-xl font-medium text-blue-700 dark:text-blue-400 leading-snug line-clamp-1">
            {title || 'หัวข้อหน้าเว็บของคุณ'}
          </p>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-2">
            {desc || 'คำอธิบายหน้าเว็บไซต์จะปรากฏในส่วนนี้บนหน้าผลการค้นหา Google...'}
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
