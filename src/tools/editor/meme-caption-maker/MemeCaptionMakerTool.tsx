import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { wrapCanvasLines } from '../../../utils/editorStudioUtils';

type MemeStyle = 'classic' | 'modern-top-bar';

export default function MemeCaptionMakerTool() {
  const tool = getToolBySlug('meme-caption-maker')!;
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [topText, setTopText] = useState('เมื่อเปิดคอมตอน 9 โมงเช้า');
  const [bottomText, setBottomText] = useState('แต่งานเข้าตั้งแต่ 8 โมง 59');
  const [style, setStyle] = useState<MemeStyle>('classic');
  const [fontSize, setFontSize] = useState(46);
  const [textColor, setTextColor] = useState('#ffffff');
  const [strokeColor, setStrokeColor] = useState('#0f172a');
  const [error, setError] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!imageUrl) return;
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.onerror = () => setError('ไม่สามารถโหลดรูปภาพนี้ได้ กรุณาลองไฟล์ PNG หรือ JPG อื่น');
    img.src = imageUrl;
    return () => {
      if (imageUrl.startsWith('blob:')) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = imgEl ? imgEl.naturalWidth : 900;
    const h = imgEl ? imgEl.naturalHeight : 640;
    const maxDim = 1600;
    const scale = Math.min(1, maxDim / Math.max(w, h));
    const cw = Math.max(300, Math.round(w * scale));
    const topBarH = style === 'modern-top-bar' ? Math.max(120, Math.round(cw * 0.2)) : 0;
    const ch = Math.max(300, Math.round(h * scale)) + topBarH;

    canvas.width = cw;
    canvas.height = ch;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, cw, ch);

    if (style === 'modern-top-bar') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, cw, topBarH);
    }

    if (imgEl) {
      ctx.drawImage(imgEl, 0, topBarH, cw, ch - topBarH);
    } else {
      const grad = ctx.createLinearGradient(0, topBarH, cw, ch);
      grad.addColorStop(0, '#0f766e');
      grad.addColorStop(1, '#1e293b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, topBarH, cw, ch - topBarH);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.font = '600 24px "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('อัปโหลดภาพของคุณ หรือแก้ไขข้อความได้เลย', cw / 2, topBarH + (ch - topBarH) / 2);
    }

    const scaledFont = Math.round((fontSize * cw) / 900);
    ctx.font = `800 ${scaledFont}px "Noto Sans Thai", Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    if (style === 'modern-top-bar') {
      const lines = wrapCanvasLines(topText, Math.floor(cw / (scaledFont * 0.52)));
      ctx.fillStyle = '#0f172a';
      const lineH = scaledFont * 1.25;
      const startY = Math.max(12, (topBarH - lines.length * lineH) / 2);
      lines.forEach((line, idx) => {
        ctx.fillText(line, cw / 2, startY + idx * lineH);
      });
    } else {
      const drawStrokedLines = (txt: string, fromBottom: boolean) => {
        if (!txt.trim()) return;
        const lines = wrapCanvasLines(txt, Math.floor(cw / (scaledFont * 0.56)));
        const lineH = scaledFont * 1.18;
        ctx.lineWidth = Math.max(4, Math.round(scaledFont * 0.14));
        ctx.lineJoin = 'round';
        ctx.strokeStyle = strokeColor;
        ctx.fillStyle = textColor;
        lines.forEach((line, idx) => {
          const y = fromBottom
            ? ch - 24 - (lines.length - idx) * lineH
            : 20 + idx * lineH;
          ctx.strokeText(line, cw / 2, y);
          ctx.fillText(line, cw / 2, y);
        });
      };
      drawStrokedLines(topText, false);
      drawStrokedLines(bottomText, true);
    }

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [imgEl, topText, bottomText, style, fontSize, textColor, strokeColor]);

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    setImageUrl(URL.createObjectURL(file));
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        {error && <ErrorBox message={error} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <FileDropzone
              accept="image/*"
              onFilesSelected={handleFiles}
              title="อัปโหลดภาพทำมีม (PNG, JPG, WebP)"
              subtitle="หรือทดลองพิมพ์บนภาพตัวอย่างได้เลย ไม่ส่งไฟล์ออกนอกเครื่อง"
            />

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                รูปแบบการจัดวางมีม
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStyle('classic')}
                  className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                    style === 'classic'
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  ขอบดำคลาสสิก บน-ล่าง
                </button>
                <button
                  type="button"
                  onClick={() => setStyle('modern-top-bar')}
                  className={`rounded-lg border px-3 py-2 text-xs sm:text-sm font-medium transition-colors ${
                    style === 'modern-top-bar'
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  แถบขาวด้านบน (สไตล์โซเชียล)
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="meme-top" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                {style === 'modern-top-bar' ? 'ข้อความแคปชันแถบด้านบน' : 'ข้อความด้านบน'}
              </label>
              <textarea
                id="meme-top"
                rows={2}
                value={topText}
                onChange={(e) => setTopText(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {style === 'classic' && (
              <div>
                <label htmlFor="meme-bottom" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  ข้อความด้านล่าง
                </label>
                <textarea
                  id="meme-bottom"
                  rows={2}
                  value={bottomText}
                  onChange={(e) => setBottomText(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="meme-size" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ขนาดฟอนต์ ({fontSize})
                </label>
                <input
                  id="meme-size"
                  type="range"
                  min={24}
                  max={84}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
              {style === 'classic' && (
                <>
                  <div>
                    <label htmlFor="meme-color" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      สีตัวอักษร
                    </label>
                    <input
                      id="meme-color"
                      type="color"
                      value={textColor}
                      onChange={(e) => setTextColor(e.target.value)}
                      className="h-9 w-full rounded cursor-pointer border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="meme-stroke" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      สีเส้นขอบ
                    </label>
                    <input
                      id="meme-stroke"
                      type="color"
                      value={strokeColor}
                      onChange={(e) => setStrokeColor(e.target.value)}
                      className="h-9 w-full rounded cursor-pointer border border-slate-300 dark:border-slate-700"
                    />
                  </div>
                </>
              )}
            </div>

            {outputBlob && (
              <DownloadButton
                blob={outputBlob}
                filename="thaitools-meme.png"
                label="ดาวน์โหลดภาพมีม (.PNG)"
                className="w-full justify-center"
              />
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <canvas
              ref={canvasRef}
              className="max-w-full h-auto rounded-lg shadow-md border border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
