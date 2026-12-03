import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

export default function AddTextToImageTool() {
  const tool = getToolBySlug('add-text-to-image')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [caption, setCaption] = useState<string>('โปรโมชันพิเศษวันนี้');
  const [fontSizePct, setFontSizePct] = useState<number>(6);
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [strokeColor, setStrokeColor] = useState<string>('#0f172a');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [xPercent, setXPercent] = useState<number>(50);
  const [yPercent, setYPercent] = useState<number>(85);
  const [addBgBox, setAddBgBox] = useState<boolean>(true);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setSourceFile(file);
      setLoadedImg(loaded.image);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg) return;
    let active = true;

    const w = loadedImg.naturalWidth;
    const h = loadedImg.naturalHeight;
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(loadedImg, 0, 0);

    const lines = caption.split('\n').filter((l) => l.length > 0);
    if (lines.length > 0) {
      const pxSize = Math.max(16, Math.round(Math.min(w, h) * (fontSizePct / 100)));
      const lineHeight = pxSize * 1.25;
      ctx.font = `700 ${pxSize}px "Noto Sans Thai", "Sarabun", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      const anchorX = (w * xPercent) / 100;
      const anchorY = (h * yPercent) / 100;
      const totalHeight = lines.length * lineHeight;
      const startY = anchorY - totalHeight / 2 + lineHeight / 2;

      if (addBgBox) {
        const maxLineW = Math.max(...lines.map((l) => ctx.measureText(l).width));
        const padX = pxSize * 0.6;
        const padY = pxSize * 0.35;
        ctx.save();
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.beginPath();
        ctx.roundRect(
          anchorX - maxLineW / 2 - padX,
          anchorY - totalHeight / 2 - padY,
          maxLineW + padX * 2,
          totalHeight + padY * 2,
          Math.max(8, pxSize * 0.25),
        );
        ctx.fill();
        ctx.restore();
      }

      lines.forEach((line, idx) => {
        const ly = startY + idx * lineHeight;
        if (strokeWidth > 0) {
          ctx.lineWidth = Math.max(1, (strokeWidth * pxSize) / 36);
          ctx.strokeStyle = strokeColor;
          ctx.lineJoin = 'round';
          ctx.strokeText(line, anchorX, ly);
        }
        ctx.fillStyle = textColor;
        ctx.fillText(line, anchorX, ly);
      });
    }

    canvasToBlob(canvas, 'image/jpeg', 0.93)
      .then((blob) => {
        if (!active) return;
        setResultBlob(blob);
        const url = URL.createObjectURL(blob);
        setPreviewUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return url;
        });
      })
      .catch(() => {
        if (active) setError('ไม่สามารถสร้างไฟล์ผลลัพธ์ได้');
      });

    return () => {
      active = false;
    };
  }, [loadedImg, caption, fontSizePct, textColor, strokeColor, strokeWidth, xPercent, yPercent, addBgBox]);

  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-text.jpg` : 'image-text.jpg';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดรูปภาพเพื่อพิมพ์ข้อความหรือแคปชันลงบนภาพ"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
            <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ข้อความบนภาพ (ขึ้นบรรทัดใหม่ได้)
                </label>
                <textarea
                  rows={3}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ขนาดตัวอักษร ({fontSizePct}% ของด้านสั้น)
                </label>
                <input
                  type="range"
                  min={2}
                  max={18}
                  value={fontSizePct}
                  onChange={(e) => setFontSizePct(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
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
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    สีขอบอักษร
                  </label>
                  <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => setStrokeColor(e.target.value)}
                    className="h-9 w-full rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความหนาขอบตัวอักษร ({strokeWidth})
                </label>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    ซ้าย-ขวา ({xPercent}%)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={xPercent}
                    onChange={(e) => setXPercent(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    บน-ล่าง ({yPercent}%)
                  </label>
                  <input
                    type="range"
                    min={10}
                    max={90}
                    value={yPercent}
                    onChange={(e) => setYPercent(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={addBgBox}
                  onChange={(e) => setAddBgBox(e.target.checked)}
                  className="accent-teal-600"
                />
                <span>ใส่แถบพื้นหลังโปร่งแสงหลังข้อความให้อ่านชัดขึ้น</span>
              </label>

              <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลดภาพ" className="w-full" />
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-3 flex items-center justify-center min-h-[320px]">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="ตัวอย่างภาพที่มีข้อความ"
                  className="max-h-[540px] max-w-full object-contain rounded"
                />
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
