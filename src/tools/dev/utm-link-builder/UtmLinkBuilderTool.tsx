import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { buildUtmUrl } from '../../../utils/seoWebUtils';

export default function UtmLinkBuilderTool() {
  const tool = getToolBySlug('utm-link-builder')!;
  const [baseUrl, setBaseUrl] = useState('https://example.com/promotion');
  const [source, setSource] = useState('line_oa');
  const [medium, setMedium] = useState('social');
  const [campaign, setCampaign] = useState('songkran_2026');
  const [term, setTerm] = useState('');
  const [content, setContent] = useState('rich_menu_btn');

  const { url, error } = useMemo(() => {
    try {
      return { url: buildUtmUrl({ baseUrl, source, medium, campaign, term, content }), error: null };
    } catch (err) {
      return { url: '', error: err instanceof Error ? err.message : 'ไม่สามารถสร้างลิงก์ได้' };
    }
  }, [baseUrl, source, medium, campaign, term, content]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'LINE OA', s: 'line_oa', m: 'social' },
            { label: 'Facebook Ads', s: 'facebook', m: 'cpc' },
            { label: 'TikTok Bio', s: 'tiktok', m: 'social' },
            { label: 'Email Newsletter', s: 'newsletter', m: 'email' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setSource(preset.s);
                setMedium(preset.m);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-1.5 text-xs font-medium hover:border-teal-500"
            >
              เทมเพลต: {preset.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="utm-base" className="block text-sm font-medium mb-1">
              URL หน้าเว็บปลายทาง *
            </label>
            <input
              id="utm-base"
              type="url"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="utm-source" className="block text-sm font-medium mb-1">
              utm_source (แหล่งที่มา เช่น facebook, line_oa, google)
            </label>
            <input
              id="utm-source"
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="utm-medium" className="block text-sm font-medium mb-1">
              utm_medium (ช่องทาง เช่น cpc, social, email, qr)
            </label>
            <input
              id="utm-medium"
              type="text"
              value={medium}
              onChange={(e) => setMedium(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="utm-campaign" className="block text-sm font-medium mb-1">
              utm_campaign (ชื่อแคมเปญ)
            </label>
            <input
              id="utm-campaign"
              type="text"
              value={campaign}
              onChange={(e) => setCampaign(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="utm-content" className="block text-sm font-medium mb-1">
              utm_content (ตำแหน่งปุ่ม/แบนเนอร์ — ไม่บังคับ)
            </label>
            <input
              id="utm-content"
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="utm-term" className="block text-sm font-medium mb-1">
              utm_term (คำค้นหาสำหรับโฆษณา Search — ไม่บังคับ)
            </label>
            <input
              id="utm-term"
              type="text"
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
        </div>

        <ErrorBox message={error} />
        <ResultBox title="ลิงก์ UTM พร้อมใช้งาน" value={url} mono />
      </div>
    </ToolLayout>
  );
}
