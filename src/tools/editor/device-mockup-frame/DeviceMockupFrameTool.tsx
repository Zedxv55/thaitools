import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';

type FrameMode = 'browser' | 'phone';

export default function DeviceMockupFrameTool() {
  const tool = getToolBySlug('device-mockup-frame')!;
  const [frameMode, setFrameMode] = useState<FrameMode>('browser');
  const [urlLabel, setUrlLabel] = useState('https://yourwebsite.co.th');
  const [bgColor, setBgColor] = useState('#0f766e');
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [imgUrl, setImgUrl] = useState('');
  const [error, setError] = useState('');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!imgUrl) return;
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.onerror = () => setError('ไม่สามารถโหลดภาพ Screenshot ได้');
    img.src = imgUrl;
    return () => {
      if (imgUrl.startsWith('blob:')) URL.revokeObjectURL(imgUrl);
    };
  }, [imgUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cw = frameMode === 'browser' ? 1280 : 900;
    const ch = frameMode === 'browser' ? 840 : 1280;
    canvas.width = cw;
    canvas.height = ch;

    const grad = ctx.createLinearGradient(0, 0, cw, ch);
    grad.addColorStop(0, bgColor);
    grad.addColorStop(1, '#1e293b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, ch);

    if (frameMode === 'browser') {
      const fx = 90;
      const fy = 78;
      const fw = cw - 180;
      const fh = ch - 156;
      const barH = 54;

      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 32;
      ctx.shadowOffsetY = 18;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, fh, 18);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#f1f5f9';
      ctx.beginPath();
      ctx.roundRect(fx, fy, fw, barH, [18, 18, 0, 0]);
      ctx.fill();

      ['#ef4444', '#f59e0b', '#22c55e'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(fx + 26 + i * 22, fy + barH / 2, 7, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(fx + 110, fy + 11, fw - 140, 32, 8);
      ctx.fill();
      ctx.fillStyle = '#64748b';
      ctx.font = '500 16px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(urlLabel, fx + 124, fy + barH / 2, fw - 170);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(fx, fy + barH, fw, fh - barH, [0, 0, 18, 18]);
      ctx.clip();
      if (imgEl) {
        const areaH = fh - barH;
        const scale = Math.max(fw / imgEl.naturalWidth, areaH / imgEl.naturalHeight);
        const dw = imgEl.naturalWidth * scale;
        const dh = imgEl.naturalHeight * scale;
        ctx.drawImage(imgEl, fx + (fw - dw) / 2, fy + barH + (areaH - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(fx, fy + barH, fw, fh - barH);
        ctx.fillStyle = '#475569';
        ctx.font = '600 24px "Noto Sans Thai", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('อัปโหลดภาพหน้าจอเว็บหรือแอปเพื่อใส่กรอบ', cw / 2, fy + fh / 2);
      }
      ctx.restore();
    } else {
      const pw = 520;
      const ph = 1040;
      const px = (cw - pw) / 2;
      const py = (ch - ph) / 2;

      ctx.shadowColor = 'rgba(0,0,0,0.45)';
      ctx.shadowBlur = 36;
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(px, py, pw, ph, 64);
      ctx.fill();
      ctx.shadowBlur = 0;

      const pad = 22;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px + pad, py + pad, pw - pad * 2, ph - pad * 2, 46);
      ctx.clip();
      if (imgEl) {
        const sw = pw - pad * 2;
        const sh = ph - pad * 2;
        const scale = Math.max(sw / imgEl.naturalWidth, sh / imgEl.naturalHeight);
        const dw = imgEl.naturalWidth * scale;
        const dh = imgEl.naturalHeight * scale;
        ctx.drawImage(imgEl, px + pad + (sw - dw) / 2, py + pad + (sh - dh) / 2, dw, dh);
      } else {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(px + pad, py + pad, pw - pad * 2, ph - pad * 2);
        ctx.fillStyle = '#475569';
        ctx.font = '600 22px "Noto Sans Thai", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('อัปโหลดภาพหน้าจอมือถือ', cw / 2, ch / 2);
      }
      ctx.restore();

      // Dynamic Island notch
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(cw / 2 - 64, py + 36, 128, 30, 15);
      ctx.fill();
    }

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [frameMode, urlLabel, bgColor, imgEl]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        {error && <ErrorBox message={error} />}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <FileDropzone
              accept="image/*"
              onFilesSelected={(files) => {
                if (files[0]) {
                  setError('');
                  setImgUrl(URL.createObjectURL(files[0]));
                }
              }}
              title="อัปโหลดภาพ Screenshot"
              subtitle="รองรับ PNG, JPG, WebP ประมวลผลในเบราว์เซอร์ 100%"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setFrameMode('browser')}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${frameMode === 'browser' ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200' : 'border-slate-200 dark:border-slate-700'}`}
              >
                กรอบหน้าต่างเบราว์เซอร์
              </button>
              <button
                type="button"
                onClick={() => setFrameMode('phone')}
                className={`rounded-lg border px-3 py-2 text-xs font-medium ${frameMode === 'phone' ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200' : 'border-slate-200 dark:border-slate-700'}`}
              >
                กรอบสมาร์ตโฟนแนวตั้ง
              </button>
            </div>

            {frameMode === 'browser' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ข้อความบนแถบ URL</label>
                <input type="text" value={urlLabel} onChange={(e) => setUrlLabel(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
              </div>
            )}

            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีฉากหลัง Mockup</label>
              <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>

            {outputBlob && (
              <DownloadButton
                blob={outputBlob}
                filename={`thaitools-mockup-${frameMode}.png`}
                label="ดาวน์โหลดภาพ Mockup (.PNG)"
                className="w-full justify-center"
              />
            )}
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-center">
            <canvas ref={canvasRef} className="max-w-full max-h-[520px] w-auto h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
