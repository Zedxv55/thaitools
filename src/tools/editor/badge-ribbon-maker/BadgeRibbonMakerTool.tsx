import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { buildBadgeSvgString } from '../../../utils/editorStudioUtils';

export default function BadgeRibbonMakerTool() {
  const tool = getToolBySlug('badge-ribbon-maker')!;
  const [topText, setTopText] = useState('THAI QUALITY PRODUCT');
  const [bottomText, setBottomText] = useState('VERIFIED 2026');
  const [centerText, setCenterText] = useState('100%');
  const [ringColor, setRingColor] = useState('#0f766e');
  const [fillColor, setFillColor] = useState('#ecfdf5');
  const [textColor, setTextColor] = useState('#0f172a');

  const svgStr = useMemo(
    () =>
      buildBadgeSvgString({
        topText,
        bottomText,
        centerText,
        ringColor,
        fillColor,
        textColor,
      }),
    [topText, bottomText, centerText, ringColor, fillColor, textColor],
  );

  const svgBlob = useMemo(() => new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' }), [svgStr]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ข้อความโค้งด้านบน</label>
            <input type="text" value={topText} onChange={(e) => setTopText(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ข้อความตรงกลาง</label>
            <input type="text" value={centerText} onChange={(e) => setCenterText(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ข้อความโค้งด้านล่าง</label>
            <input type="text" value={bottomText} onChange={(e) => setBottomText(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีขอบตรา</label>
              <input type="color" value={ringColor} onChange={(e) => setRingColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีพื้น</label>
              <input type="color" value={fillColor} onChange={(e) => setFillColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีตัวอักษร</label>
              <input type="color" value={textColor} onChange={(e) => setTextColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
          </div>

          <DownloadButton
            blob={svgBlob}
            filename="thaitools-badge-seal.svg"
            label="ดาวน์โหลดตราประทับเวกเตอร์ (.SVG)"
            className="w-full justify-center"
          />
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-8 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800" dangerouslySetInnerHTML={{ __html: svgStr }} />
        </div>
      </div>
    </ToolLayout>
  );
}
