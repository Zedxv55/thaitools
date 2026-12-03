import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ResultBox, ToolLayout } from '../../../components/shared';
import { generateSitemapXml } from '../../../utils/seoWebUtils';

export default function SitemapXmlGeneratorTool() {
  const tool = getToolBySlug('sitemap-xml-generator')!;
  const [urlsText, setUrlsText] = useState(
    'https://example.com/\nhttps://example.com/about\nhttps://example.com/tools/vat-discount-calculator\nhttps://example.com/contact',
  );
  const [changefreq, setChangefreq] = useState('weekly');
  const [priority, setPriority] = useState('0.8');
  const [lastmod, setLastmod] = useState(() => new Date().toISOString().slice(0, 10));

  const xml = useMemo(
    () =>
      generateSitemapXml(urlsText.split(/\r?\n/), {
        changefreq,
        priority,
        lastmod,
      }),
    [urlsText, changefreq, priority, lastmod],
  );

  const validUrlCount = (xml.match(/<url>/g) ?? []).length;
  const blob = useMemo(() => new Blob([xml], { type: 'application/xml;charset=utf-8' }), [xml]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="sm-lastmod" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              วันที่แก้ไขล่าสุด (lastmod)
            </label>
            <input
              id="sm-lastmod"
              type="date"
              value={lastmod}
              onChange={(e) => setLastmod(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sm-freq" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ความถี่อัปเดต (changefreq)
            </label>
            <select
              id="sm-freq"
              value={changefreq}
              onChange={(e) => setChangefreq(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="daily">daily (ทุกวัน)</option>
              <option value="weekly">weekly (ทุกสัปดาห์)</option>
              <option value="monthly">monthly (ทุกเดือน)</option>
              <option value="yearly">yearly (ทุกปี)</option>
            </select>
          </div>
          <div>
            <label htmlFor="sm-prio" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ความสำคัญ (priority)
            </label>
            <select
              id="sm-prio"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="1.0">1.0 (หน้าแรก)</option>
              <option value="0.8">0.8 (หน้าหลัก / หมวดหมู่)</option>
              <option value="0.6">0.6 (บทความ / เครื่องมือ)</option>
              <option value="0.4">0.4 (หน้านโยบาย)</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="sm-urls" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            รายการ URL เต็มรูปแบบ (บรรทัดละ 1 URL ขึ้นต้นด้วย https://)
          </label>
          <textarea
            id="sm-urls"
            rows={6}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm"
          />
        </div>

        <ResultBox
          title={`ผลลัพธ์ sitemap.xml (${validUrlCount} URLs ที่ถูกต้อง)`}
          value={xml}
          mono
          actions={<DownloadButton blob={blob} filename="sitemap.xml" label="ดาวน์โหลด sitemap.xml" />}
        />
      </div>
    </ToolLayout>
  );
}
