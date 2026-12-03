import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240">
  <rect width="240" height="240" rx="48" fill="#0D9488"/>
  <text x="120" y="138" font-family="sans-serif" font-size="72" font-weight="bold" fill="#FFFFFF" text-anchor="middle">TH</text>
</svg>`;

export default function SvgToPngConverterTool() {
  const tool = getToolBySlug('svg-to-png-converter')!;
  const [svgCode, setSvgCode] = useState(SAMPLE_SVG);
  const [scale, setScale] = useState(2);
  const [format, setFormat] = useState<'image/png' | 'image/webp'>('image/png');
  const [transparentBg, setTransparentBg] = useState(true);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const convertNow = async (rawSvg = svgCode, mult = scale, fmt = format, transp = transparentBg) => {
    setError(null);
    if (!rawSvg.trim().includes('<svg')) {
      setError('กรุณาอัปโหลดไฟล์ SVG หรือวางโค้ด <svg>...</svg> ที่ถูกต้อง');
      return;
    }
    try {
      const svgBlob = new Blob([rawSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.src = url;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('ไม่สามารถเรนเดอร์โค้ด SVG นี้ได้'));
      });

      const baseW = img.naturalWidth || 512;
      const baseH = img.naturalHeight || 512;
      const outW = Math.min(4096, Math.round(baseW * mult));
      const outH = Math.min(4096, Math.round(baseH * mult));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D ไม่พร้อมใช้งาน');
      if (!transp) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, outW, outH);
      }
      ctx.drawImage(img, 0, 0, outW, outH);
      URL.revokeObjectURL(url);

      const outBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('แปลงไฟล์ไม่สำเร็จ'))), fmt, 0.95);
      });

      setResultBlob(outBlob);
      setResultUrl(canvas.toDataURL(fmt));
      setDimensions({ w: outW, h: outH });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถแปลง SVG เป็นรูปภาพได้');
    }
  };

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    const text = await f.text();
    setSvgCode(text);
    await convertNow(text);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          accept=".svg,image/svg+xml"
          allowedExtensionsLabel="SVG"
          title="อัปโหลดไฟล์ .svg หรือแก้ไขโค้ดด้านล่าง"
          onFilesSelected={handleFiles}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <div>
            <label htmlFor="svg-scale" className="block text-xs font-medium mb-1">ความละเอียด ({scale}x)</label>
            <select
              id="svg-scale"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
            >
              <option value={1}>1x (ขนาดตามไฟล์เดิม)</option>
              <option value={2}>2x (Retina คมชัด)</option>
              <option value={4}>4x (ความละเอียดสูง)</option>
            </select>
          </div>
          <div>
            <label htmlFor="svg-fmt" className="block text-xs font-medium mb-1">ไฟล์ปลายทาง</label>
            <select
              id="svg-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/webp')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
            >
              <option value="image/png">PNG (รองรับพื้นหลังโปร่งใส)</option>
              <option value="image/webp">WebP (ไฟล์เล็กกว่า)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer self-end pb-1">
            <input type="checkbox" checked={transparentBg} onChange={(e) => setTransparentBg(e.target.checked)} className="accent-teal-600" />
            <span>พื้นหลังโปร่งใส</span>
          </label>
        </div>

        <div>
          <label htmlFor="svg-raw-code" className="block text-sm font-medium mb-1.5">โค้ด SVG</label>
          <textarea
            id="svg-raw-code"
            rows={5}
            value={svgCode}
            onChange={(e) => setSvgCode(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm"
          />
        </div>

        <button
          type="button"
          onClick={() => void convertNow()}
          className="rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          แปลงเป็น {format === 'image/png' ? 'PNG' : 'WebP'} ทันที
        </button>

        <ErrorBox message={error} />

        {resultUrl && dimensions && (
          <div className="flex flex-col sm:flex-row items-center gap-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <img src={resultUrl} alt="ผลลัพธ์ภาพที่แปลงจาก SVG" className="max-h-40 rounded-lg border border-slate-200 bg-white p-2" />
            <div className="space-y-2">
              <p className="text-sm text-slate-700 dark:text-slate-200">
                ขนาดภาพที่ได้: <strong className="tabular-nums">{dimensions.w} × {dimensions.h} px</strong>
              </p>
              <DownloadButton
                blob={resultBlob}
                filename={format === 'image/png' ? 'converted-svg.png' : 'converted-svg.webp'}
                label={`ดาวน์โหลด ${format === 'image/png' ? 'PNG' : 'WebP'}`}
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
