import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';

export default function PolaroidFrameMakerTool() {
  const tool = getToolBySlug('polaroid-frame-maker')!;
  const [caption, setCaption] = useState('เชียงใหม่ · ธันวาคม 2569');
  const [frameColor, setFrameColor] = useState('#fefefe');
  const [vintage, setVintage] = useState(true);
  const [imgUrl, setImgUrl] = useState('');
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [error, setError] = useState('');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!imgUrl) return;
    const img = new Image();
    img.onload = () => setImgEl(img);
    img.onerror = () => setError('ไม่สามารถโหลดรูปภาพได้');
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

    const w = 960;
    const h = 1140;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = frameColor;
    ctx.fillRect(0, 0, w, h);

    const pad = 54;
    const picSize = w - pad * 2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, pad, picSize, picSize);
    ctx.clip();
    if (vintage) {
      ctx.filter = 'contrast(1.06) saturate(0.88) sepia(0.14)';
    }
    if (imgEl) {
      const scale = Math.max(picSize / imgEl.naturalWidth, picSize / imgEl.naturalHeight);
      const dw = imgEl.naturalWidth * scale;
      const dh = imgEl.naturalHeight * scale;
      ctx.drawImage(imgEl, pad + (picSize - dw) / 2, pad + (picSize - dh) / 2, dw, dh);
    } else {
      const grad = ctx.createLinearGradient(pad, pad, pad + picSize, pad + picSize);
      grad.addColorStop(0, '#0f766e');
      grad.addColorStop(1, '#f59e0b');
      ctx.fillStyle = grad;
      ctx.fillRect(pad, pad, picSize, picSize);
      ctx.filter = 'none';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.font = '600 28px "Noto Sans Thai", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('อัปโหลดภาพถ่ายใส่กรอบโพลารอยด์', w / 2, pad + picSize / 2);
    }
    ctx.restore();

    ctx.fillStyle = '#1e293b';
    ctx.font = '600 36px "Noto Sans Thai", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(caption, w / 2, pad + picSize + (h - (pad + picSize)) / 2, picSize);

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [caption, frameColor, vintage, imgEl]);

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
              title="อัปโหลดภาพถ่ายโพลารอยด์"
              subtitle="ระบบครอบตัดกึ่งกลางเป็นกรอบสี่เหลี่ยมจัตุรัสให้อัตโนมัติ"
            />
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ข้อความใต้ภาพ (วันที่ / สถานที่)</label>
              <input type="text" value={caption} onChange={(e) => setCaption(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div className="flex items-center justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200">
                <input type="checkbox" checked={vintage} onChange={(e) => setVintage(e.target.checked)} className="rounded text-teal-600" />
                โทนฟิล์มวินเทจอุ่น (Warm Film)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">สีกรอบ</span>
                <input type="color" value={frameColor} onChange={(e) => setFrameColor(e.target.value)} className="h-8 w-10 rounded border border-slate-300 cursor-pointer" />
              </div>
            </div>
            {outputBlob && (
              <DownloadButton
                blob={outputBlob}
                filename="thaitools-polaroid.png"
                label="ดาวน์โหลดภาพโพลารอยด์ (.PNG)"
                className="w-full justify-center"
              />
            )}
          </div>
          <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-6 flex items-center justify-center">
            <canvas ref={canvasRef} className="max-w-full max-h-[500px] w-auto h-auto shadow-xl border border-slate-200 dark:border-slate-800" />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
