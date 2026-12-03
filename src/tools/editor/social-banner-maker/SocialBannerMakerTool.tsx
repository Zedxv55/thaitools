import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { wrapCanvasLines } from '../../../utils/editorStudioUtils';

const BANNER_SIZES = [
  { id: 'yt', label: 'YouTube Thumbnail (1280×720)', w: 1280, h: 720 },
  { id: 'og', label: 'OG / Facebook Post (1200×630)', w: 1200, h: 630 },
  { id: 'ig', label: 'Instagram / Shopee Square (1080×1080)', w: 1080, h: 1080 },
  { id: 'line', label: 'LINE Rich Menu Header (1200×405)', w: 1200, h: 405 },
] as const;

export default function SocialBannerMakerTool() {
  const tool = getToolBySlug('social-banner-maker')!;
  const [sizeId, setSizeId] = useState<string>('yt');
  const [headline, setHeadline] = useState('ลดแรงส่งท้ายเดือน สูงสุด 50%');
  const [subline, setSubline] = useState('ส่งฟรีทั่วไทย ไม่มีขั้นต่ำ เฉพาะวันที่ 1–5 เท่านั้น');
  const [badgeText, setBadgeText] = useState('FLASH SALE');
  const [colorA, setColorA] = useState('#0f766e');
  const [colorB, setColorB] = useState('#0f172a');
  const [accentColor, setAccentColor] = useState('#f59e0b');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const preset = BANNER_SIZES.find((b) => b.id === sizeId) ?? BANNER_SIZES[0];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { w, h } = preset;
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, colorA);
    grad.addColorStop(1, colorB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Decorative circles
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.beginPath();
    ctx.arc(w * 0.88, h * 0.2, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(w * 0.12, h * 0.85, Math.min(w, h) * 0.26, 0, Math.PI * 2);
    ctx.fill();

    const padX = Math.round(w * 0.075);
    const padY = Math.round(h * 0.14);

    if (badgeText.trim()) {
      ctx.font = `700 ${Math.round(h * 0.045)}px "Noto Sans Thai", sans-serif`;
      const bw = ctx.measureText(badgeText.trim()).width + 44;
      const bh = Math.round(h * 0.09);
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.roundRect(padX, padY, bw, bh, 12);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText.trim(), padX + 22, padY + bh / 2);
    }

    const headSize = Math.round(Math.min(w, h) * 0.105);
    ctx.font = `800 ${headSize}px "Noto Sans Thai", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const headLines = wrapCanvasLines(headline, Math.floor((w - padX * 2) / (headSize * 0.56)));
    const headStartY = padY + (badgeText.trim() ? Math.round(h * 0.14) : 0);
    headLines.forEach((line, idx) => {
      ctx.fillText(line, padX, headStartY + idx * headSize * 1.24);
    });

    const subSize = Math.round(Math.min(w, h) * 0.048);
    ctx.font = `500 ${subSize}px "Noto Sans Thai", sans-serif`;
    ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
    const subLines = wrapCanvasLines(subline, Math.floor((w - padX * 2) / (subSize * 0.52)));
    const subStartY = headStartY + headLines.length * headSize * 1.24 + 18;
    subLines.forEach((line, idx) => {
      ctx.fillText(line, padX, subStartY + idx * subSize * 1.35);
    });

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [preset, headline, subline, badgeText, colorA, colorB, accentColor]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="banner-size" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ขนาดแบนเนอร์มาตรฐาน
            </label>
            <select
              id="banner-size"
              value={sizeId}
              onChange={(e) => setSizeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {BANNER_SIZES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="banner-badge" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ป้ายกำกับ (Badge)
            </label>
            <input
              id="banner-badge"
              type="text"
              value={badgeText}
              onChange={(e) => setBadgeText(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="banner-head" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              พาดหัวหลัก (Headline)
            </label>
            <textarea
              id="banner-head"
              rows={2}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="banner-sub" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              คำบรรยายรอง (Sub-headline)
            </label>
            <textarea
              id="banner-sub"
              rows={2}
              value={subline}
              onChange={(e) => setSubline(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีพื้นหลัง 1</label>
              <input type="color" value={colorA} onChange={(e) => setColorA(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีพื้นหลัง 2</label>
              <input type="color" value={colorB} onChange={(e) => setColorB(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีป้ายเน้น</label>
              <input type="color" value={accentColor} onChange={(e) => setAccentColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
          </div>

          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename={`thaitools-banner-${preset.w}x${preset.h}.png`}
              label={`ดาวน์โหลด (${preset.w}×${preset.h} PNG)`}
              className="w-full justify-center"
            />
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    </ToolLayout>
  );
}
