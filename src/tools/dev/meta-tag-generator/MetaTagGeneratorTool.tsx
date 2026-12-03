import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { generateMetaTags } from '../../../utils/seoWebUtils';

export default function MetaTagGeneratorTool() {
  const tool = getToolBySlug('meta-tag-generator')!;
  const [title, setTitle] = useState('ThaiTools — ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย');
  const [description, setDescription] = useState(
    'รวมเครื่องมือแปลงไฟล์ ย่อรูป คำนวณภาษี เงินเดือน และเครื่องมือนักพัฒนา ใช้งานฟรีในเบราว์เซอร์ 100% ไม่เก็บข้อมูล',
  );
  const [keywords, setKeywords] = useState('เครื่องมือออนไลน์ฟรี, ย่อรูป, แปลง PDF, คำนวณภาษี');
  const [canonicalUrl, setCanonicalUrl] = useState('https://thaitools.example.com/');
  const [siteName, setSiteName] = useState('ThaiTools');
  const [ogImage, setOgImage] = useState('https://thaitools.example.com/og-cover.png');
  const [robots, setRobots] = useState('index, follow');

  const html = useMemo(
    () =>
      generateMetaTags({
        title,
        description,
        keywords,
        canonicalUrl,
        siteName,
        ogImage,
        robots,
      }),
    [title, description, keywords, canonicalUrl, siteName, ogImage, robots],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="meta-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Title ของหน้าเว็บ ({Array.from(title).length} ตัวอักษร — แนะนำไม่เกิน 60)
            </label>
            <input
              id="meta-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="meta-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Meta Description ({Array.from(description).length} ตัวอักษร — แนะนำ 120–155)
            </label>
            <textarea
              id="meta-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="meta-canonical" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Canonical URL
            </label>
            <input
              id="meta-canonical"
              type="url"
              value={canonicalUrl}
              onChange={(e) => setCanonicalUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="meta-robots" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Robots Indexing
            </label>
            <select
              id="meta-robots"
              value={robots}
              onChange={(e) => setRobots(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="index, follow">index, follow (อนุญาตให้เก็บดัชนี)</option>
              <option value="noindex, follow">noindex, follow (ไม่แสดงใน Google แต่ตามลิงก์)</option>
              <option value="noindex, nofollow">noindex, nofollow (ปิดการเก็บดัชนีทั้งหมด)</option>
            </select>
          </div>

          <div>
            <label htmlFor="meta-og-image" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              OG Image URL (แนะนำ 1200×630 px)
            </label>
            <input
              id="meta-og-image"
              type="url"
              value={ogImage}
              onChange={(e) => setOgImage(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="meta-keywords" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Site Name &amp; Keywords (ไม่บังคับ)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                aria-label="ชื่อเว็บไซต์ og:site_name"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="ชื่อเว็บ"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
              <input
                id="meta-keywords"
                type="text"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                placeholder="คีย์เวิร์ดคั่นด้วย ,"
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox title="โค้ด HTML Meta Tags สำหรับวางใน <head>" value={html} mono />
      </div>
    </ToolLayout>
  );
}
