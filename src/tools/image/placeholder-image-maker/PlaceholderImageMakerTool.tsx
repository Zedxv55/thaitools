import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { canvasToBlob } from '../../../utils/fileUtils';

const PRESETS = [
  { label: 'OG / Social (1200×630)', w: 1200, h: 630 },
  { label: 'IG Square (1080×1080)', w: 1080, h: 1080 },
  { label: 'Banner (800×400)', w: 800, h: 400 },
  { label: 'Card Thumbnail (600×400)', w: 600, h: 400 },
  { label: 'Avatar (400×400)', w: 400, h: 400 },
];

export default function PlaceholderImageMakerTool() {
  const tool = getToolBySlug('placeholder-image-maker')!;
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(450);
  const [bgColor, setBgColor] = useState<string>('#0f172a');
  const [textColor, setTextColor] = useState<string>('#f8fafc');
  const [customText, setCustomText] = useState<string>('');
  const [showGrid, setShowGrid] = useState<boolean>(true);
  const [format, setFormat] = useState<'image/png' | 'image/webp' | 'image/svg+xml'>('image/png');
  const [blob, setBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const safeW = Math.min(4096, Math.max(16, Math.round(width || 800)));
  const safeH = Math.min(4096, Math.max(16, Math.round(height || 450)));
  const displayText = customText.trim() || `${safeW} × ${safeH}`;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    let active = true;

    if (format === 'image/svg+xml') {
      const escaped = displayText
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
      const fontSize = Math.max(14, Math.round(Math.min(safeW, safeH) / 10));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${safeW}" height="${safeH}" viewBox="0 0 ${safeW} ${safeH}">
  <rect width="100%" height="100%" fill="${bgColor}" />
  ${showGrid ? `<rect x="1" y="1" width="${safeW - 2}" height="${safeH - 2}" fill="none" stroke="${textColor}" stroke-opacity="0.22" stroke-width="2" />` : ''}
  <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="${textColor}" font-family="system-ui, -apple-system, sans-serif" font-weight="600" font-size="${fontSize}">${escaped}</text>
</svg>`;
      const svgBlob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      setBlob(svgBlob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      return () => {
        active = false;
      };
    }

    const canvas = document.createElement('canvas');
    canvas.width = safeW;
    canvas.height = safeH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, safeW, safeH);

    if (showGrid) {
      ctx.save();
      ctx.strokeStyle = textColor;
      ctx.globalAlpha = 0.12;
      ctx.lineWidth = 1;
      const step = Math.max(24, Math.round(Math.min(safeW, safeH) / 12));
      for (let x = step; x < safeW; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, safeH);
        ctx.stroke();
      }
      for (let y = step; y < safeH; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(safeW, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, safeW - 2, safeH - 2);
      ctx.restore();
    }

    const fontSize = Math.max(14, Math.min(140, Math.round(Math.min(safeW, safeH) / 9)));
    ctx.fillStyle = textColor;
    ctx.font = `600 ${fontSize}px system-ui, -apple-system, "Noto Sans Thai", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayText, safeW / 2, safeH / 2, safeW * 0.9);

    canvasToBlob(canvas, format, format === 'image/webp' ? 0.92 : undefined).then((b) => {
      if (!active) return;
      const url = URL.createObjectURL(b);
      setBlob(b);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    });

    return () => {
      active = false;
    };
  }, [safeW, safeH, bgColor, textColor, displayText, showGrid, format]);

  const ext = format === 'image/svg+xml' ? 'svg' : format === 'image/webp' ? 'webp' : 'png';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setWidth(p.w);
                setHeight(p.h);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 text-xs font-medium hover:border-teal-500"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              กว้าง (px)
            </label>
            <input
              type="number"
              min={16}
              max={4096}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              สูง (px)
            </label>
            <input
              type="number"
              min={16}
              max={4096}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ข้อความบนภาพ
            </label>
            <input
              type="text"
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder={`${safeW} × ${safeH}`}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                พื้นหลัง
              </label>
              <input
                type="color"
                value={bgColor}
                onChange={(e) => setBgColor(e.target.value)}
                className="h-9 w-full rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                สีตัวอักษร
              </label>
              <input
                type="color"
                value={textColor}
                onChange={(e) => setTextColor(e.target.value)}
                className="h-9 w-full rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ไฟล์เอาต์พุต
            </label>
            <select
              value={format}
              onChange={(e) =>
                setFormat(e.target.value as 'image/png' | 'image/webp' | 'image/svg+xml')
              }
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
              <option value="image/svg+xml">SVG</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={showGrid}
              onChange={(e) => setShowGrid(e.target.checked)}
              className="accent-teal-600"
            />
            <span>แสดงเส้นตารางไกด์บนภาพ</span>
          </label>
          <DownloadButton
            blob={blob}
            filename={`placeholder-${safeW}x${safeH}.${ext}`}
            label={`ดาวน์โหลด (${safeW}×${safeH}.${ext})`}
          />
        </div>

        {previewUrl && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4 flex justify-center">
            <img
              src={previewUrl}
              alt={`Placeholder ${safeW}x${safeH}`}
              className="max-h-[460px] max-w-full object-contain rounded shadow-sm"
            />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
