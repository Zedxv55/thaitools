import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

interface CensorBox {
  id: number;
  x: number; // normalized 0..1 relative to image
  y: number;
  w: number;
  h: number;
  mode: 'pixelate' | 'blur' | 'solid';
  intensity: number;
}

export default function ImageBlurCensorTool() {
  const tool = getToolBySlug('image-blur-censor')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [imgSize, setImgSize] = useState<{ w: number; h: number } | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [mode, setMode] = useState<'pixelate' | 'blur' | 'solid'>('pixelate');
  const [intensity, setIntensity] = useState<number>(18);
  const [boxes, setBoxes] = useState<CensorBox[]>([]);
  const [draftBox, setDraftBox] = useState<{ startX: number; startY: number; curX: number; curY: number } | null>(null);
  const [outputFormat, setOutputFormat] = useState<'image/png' | 'image/jpeg'>('image/png');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const loaded = await loadImageFromFile(file);
      objectUrlRef.current = loaded.objectUrl;
      setSourceFile(file);
      setLoadedImg(loaded.image);
      setImgSize({ w: loaded.width, h: loaded.height });
      setBoxes([]);
      setResultBlob(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  const renderToCanvas = (
    targetCanvas: HTMLCanvasElement,
    img: HTMLImageElement,
    activeBoxes: CensorBox[],
    previewDraft?: { startX: number; startY: number; curX: number; curY: number } | null,
  ) => {
    targetCanvas.width = img.naturalWidth;
    targetCanvas.height = img.naturalHeight;
    const ctx = targetCanvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, targetCanvas.width, targetCanvas.height);
    ctx.drawImage(img, 0, 0);

    for (const box of activeBoxes) {
      const bx = Math.round(box.x * targetCanvas.width);
      const by = Math.round(box.y * targetCanvas.height);
      const bw = Math.max(1, Math.round(box.w * targetCanvas.width));
      const bh = Math.max(1, Math.round(box.h * targetCanvas.height));

      if (box.mode === 'solid') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bx, by, bw, bh);
      } else if (box.mode === 'blur') {
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, by, bw, bh);
        ctx.clip();
        ctx.filter = `blur(${Math.max(4, box.intensity)}px)`;
        ctx.drawImage(img, 0, 0);
        ctx.restore();
      } else {
        const block = Math.max(6, Math.round(box.intensity * (targetCanvas.width / 800 + 0.5)));
        const temp = document.createElement('canvas');
        const sw = Math.max(1, Math.floor(bw / block));
        const sh = Math.max(1, Math.floor(bh / block));
        temp.width = sw;
        temp.height = sh;
        const tctx = temp.getContext('2d');
        if (tctx) {
          tctx.imageSmoothingEnabled = false;
          tctx.drawImage(img, bx, by, bw, bh, 0, 0, sw, sh);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(temp, 0, 0, sw, sh, bx, by, bw, bh);
          ctx.restore();
        }
      }
    }

    if (previewDraft) {
      const x = Math.min(previewDraft.startX, previewDraft.curX) * targetCanvas.width;
      const y = Math.min(previewDraft.startY, previewDraft.curY) * targetCanvas.height;
      const w = Math.abs(previewDraft.curX - previewDraft.startX) * targetCanvas.width;
      const h = Math.abs(previewDraft.curY - previewDraft.startY) * targetCanvas.height;
      ctx.save();
      ctx.strokeStyle = '#0d9488';
      ctx.lineWidth = Math.max(2, targetCanvas.width / 300);
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(x, y, w, h);
      ctx.restore();
    }
  };

  useEffect(() => {
    if (!loadedImg || !canvasRef.current) return;
    renderToCanvas(canvasRef.current, loadedImg, boxes, draftBox);
  }, [loadedImg, boxes, draftBox]);

  useEffect(() => {
    if (!loadedImg || boxes.length === 0) {
      setResultBlob(null);
      return;
    }
    let cancelled = false;
    const exportCanvas = document.createElement('canvas');
    renderToCanvas(exportCanvas, loadedImg, boxes, null);
    canvasToBlob(exportCanvas, outputFormat, outputFormat === 'image/jpeg' ? 0.92 : undefined)
      .then((blob) => {
        if (!cancelled) setResultBlob(blob);
      })
      .catch(() => {
        if (!cancelled) setError('ไม่สามารถสร้างไฟล์ผลลัพธ์ได้');
      });
    return () => {
      cancelled = true;
    };
  }, [loadedImg, boxes, outputFormat]);

  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    return { x, y };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!loadedImg) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getNormalizedPoint(e);
    setDraftBox({ startX: pt.x, startY: pt.y, curX: pt.x, curY: pt.y });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draftBox) return;
    const pt = getNormalizedPoint(e);
    setDraftBox((prev) => (prev ? { ...prev, curX: pt.x, curY: pt.y } : null));
  };

  const handlePointerUp = () => {
    if (!draftBox) return;
    const x = Math.min(draftBox.startX, draftBox.curX);
    const y = Math.min(draftBox.startY, draftBox.curY);
    const w = Math.abs(draftBox.curX - draftBox.startX);
    const h = Math.abs(draftBox.curY - draftBox.startY);
    setDraftBox(null);
    if (w > 0.01 && h > 0.01) {
      setBoxes((prev) => [
        ...prev,
        { id: Date.now() + Math.random(), x, y, w, h, mode, intensity },
      ]);
    }
  };

  const ext = outputFormat === 'image/png' ? 'png' : 'jpg';
  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-censored.${ext}` : `censored.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดรูปภาพที่ต้องการเบลอหรือเซ็นเซอร์"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && imgSize && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  รูปแบบการเซ็นเซอร์
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {[
                    { id: 'pixelate', label: 'โมเสก' },
                    { id: 'blur', label: 'เบลอ' },
                    { id: 'solid', label: 'แถบดำ' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMode(item.id as 'pixelate' | 'blur' | 'solid')}
                      className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                        mode === item.id
                          ? 'bg-teal-600 text-white'
                          : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  ความเข้ม ({intensity})
                </label>
                <input
                  type="range"
                  min={6}
                  max={45}
                  value={intensity}
                  disabled={mode === 'solid'}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  ไฟล์ดาวน์โหลด
                </label>
                <select
                  value={outputFormat}
                  onChange={(e) => setOutputFormat(e.target.value as 'image/png' | 'image/jpeg')}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="image/png">PNG (คมชัดสูงสุด)</option>
                  <option value="image/jpeg">JPEG (ไฟล์เล็ก)</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                ลากเมาส์หรือนิ้วบนภาพเพื่อตีกรอบปิดบังจุดที่ต้องการ ({boxes.length} จุด · {imgSize.w}×{imgSize.h} px)
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes((prev) => prev.slice(0, -1))}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40"
                >
                  ย้อนกลับ 1 จุด
                </button>
                <button
                  type="button"
                  disabled={boxes.length === 0}
                  onClick={() => setBoxes([])}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 disabled:opacity-40"
                >
                  ล้างทั้งหมด
                </button>
                <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลดภาพ" />
              </div>
            </div>

            <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-2 flex justify-center">
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                className="max-w-full max-h-[580px] w-auto h-auto cursor-crosshair touch-none rounded"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
