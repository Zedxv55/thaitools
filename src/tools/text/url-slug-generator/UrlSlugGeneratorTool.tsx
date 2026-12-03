import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { generateUrlSlug } from '../../../utils/thaiTextAdvanced';

export default function UrlSlugGeneratorTool() {
  const tool = getToolBySlug('url-slug-generator')!;
  const [title, setTitle] = useState('วิธีคำนวณภาษีเงินได้บุคคลธรรมดา ปี 2569 แบบเข้าใจง่าย!');
  const [mode, setMode] = useState<'transliterate-en' | 'keep-thai'>('transliterate-en');

  const slugEn = useMemo(() => generateUrlSlug(title, 'transliterate-en'), [title]);
  const slugThai = useMemo(() => generateUrlSlug(title, 'keep-thai'), [title]);
  const activeSlug = mode === 'transliterate-en' ? slugEn : slugThai;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="slug-title-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ชื่อบทความหรือหัวข้อหน้าเว็บ
          </label>
          <input
            id="slug-title-input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="พิมพ์หัวข้อภาษาไทยหรืออังกฤษ..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('transliterate-en')}
            className={`rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'transliterate-en'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            ถอดเสียงภาษาอังกฤษ (แนะนำสำหรับ URL สั้น)
          </button>
          <button
            type="button"
            onClick={() => setMode('keep-thai')}
            className={`rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'keep-thai'
                ? 'border-teal-600 bg-teal-600 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
            }`}
          >
            คงอักษรภาษาไทยไว้ใน URL (SEO ภาษาไทย)
          </button>
        </div>

        <ResultBox title="URL Slug ที่สร้างได้" value={activeSlug} mono />

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-2 text-xs sm:text-sm">
          <p className="text-slate-500 dark:text-slate-400">ตัวอย่างลิงก์เมื่อใช้งานจริง:</p>
          <p className="font-mono-code break-all text-teal-700 dark:text-teal-400">
            https://example.com/blog/{activeSlug || 'your-slug'}
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
