import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ResultBox, ToolLayout } from '../../../components/shared';
import { generateRobotsTxt } from '../../../utils/seoWebUtils';

export default function RobotsTxtGeneratorTool() {
  const tool = getToolBySlug('robots-txt-generator')!;
  const [allowAll, setAllowAll] = useState(true);
  const [disallowText, setDisallowText] = useState('/admin/\n/private/\n/api/');
  const [allowText, setAllowText] = useState('/');
  const [sitemapUrl, setSitemapUrl] = useState('https://example.com/sitemap.xml');
  const [crawlDelay, setCrawlDelay] = useState(0);

  const robotsTxt = useMemo(
    () =>
      generateRobotsTxt({
        allowAll,
        disallowPaths: disallowText.split(/\r?\n/),
        allowPaths: allowText.split(/\r?\n/),
        sitemapUrl,
        crawlDelay,
      }),
    [allowAll, disallowText, allowText, sitemapUrl, crawlDelay],
  );

  const blob = useMemo(() => new Blob([robotsTxt], { type: 'text/plain;charset=utf-8' }), [robotsTxt]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="robots-policy" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              นโยบายเริ่มต้นสำหรับ Search Engine (Googlebot, Bingbot ฯลฯ)
            </label>
            <select
              id="robots-policy"
              value={allowAll ? 'allow' : 'block'}
              onChange={(e) => setAllowAll(e.target.value === 'allow')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="allow">อนุญาตให้เก็บข้อมูลเว็บ (ระบุโฟลเดอร์ยกเว้นได้)</option>
              <option value="block">ปิดกั้นบอททั้งหมด (Disallow: / เหมาะกับเว็บ Staging)</option>
            </select>
          </div>

          <div>
            <label htmlFor="robots-sitemap" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Sitemap XML URL
            </label>
            <input
              id="robots-sitemap"
              type="url"
              value={sitemapUrl}
              onChange={(e) => setSitemapUrl(e.target.value)}
              placeholder="https://example.com/sitemap.xml"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          {allowAll && (
            <>
              <div>
                <label htmlFor="robots-disallow" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  เส้นทางที่ห้ามบอทเข้าถึง (Disallow — บรรทัดละ 1 path)
                </label>
                <textarea
                  id="robots-disallow"
                  rows={4}
                  value={disallowText}
                  onChange={(e) => setDisallowText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono-code text-sm"
                />
              </div>

              <div>
                <label htmlFor="robots-allow" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  เส้นทางที่อนุญาต (Allow — บรรทัดละ 1 path)
                </label>
                <textarea
                  id="robots-allow"
                  rows={4}
                  value={allowText}
                  onChange={(e) => setAllowText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 font-mono-code text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label htmlFor="robots-delay" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Crawl-delay (วินาที · ใส่ 0 หากไม่ต้องการกำหนด)
            </label>
            <input
              id="robots-delay"
              type="number"
              min={0}
              max={60}
              value={crawlDelay}
              onChange={(e) => setCrawlDelay(Math.max(0, Number(e.target.value) || 0))}
              className="w-full sm:w-48 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <ResultBox
          title="ไฟล์ robots.txt ที่สร้างได้"
          value={robotsTxt}
          mono
          actions={<DownloadButton blob={blob} filename="robots.txt" label="ดาวน์โหลด robots.txt" />}
        />
      </div>
    </ToolLayout>
  );
}
