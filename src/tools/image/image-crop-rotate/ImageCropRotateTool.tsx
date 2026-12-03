import React, { useEffect, useRef, useState } from 'react';
import { FlipHorizontal2, FlipVertical2, RotateCcw, RotateCw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

interface CropRect {
  // Normalized 0..1 relative to rotated/flipped canvas
  x: number;
  y: number;
  w: number;
  h: number;
}

type DragAction =
  | { type: 'move'; startX: number; startY: number; orig: CropRect }
  | { type: 'nw' | 'ne' | 'sw' | 'se'; startX: number; startY: number; orig: CropRect };

export default function ImageCropRotateTool() {
  const tool = getToolBySlug('image-crop-rotate')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [sourceObjUrl, setSourceObjUrl] = useState<string | null>(null);

  const [rotation, setRotation] = useState<number>(0); // 0, 90, 180, 270
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [crop, setCrop] = useState<CropRect>({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
  const [outputMime, setOutputMime] = useState<'image/png' | 'image/jpeg'>('image/png');

  const [transformedCanvasUrl, setTransformedCanvasUrl] = useState<string | null>(null);
  const [transformedDims, setTransformedDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragAction | null>(null);

  useEffect(() => {
    return () => {
      if (sourceObjUrl) URL.revokeObjectURL(sourceObjUrl);
    };
  }, [sourceObjUrl]);

  useEffect(() => {
    return () => {
      if (resultPreview) URL.revokeObjectURL(resultPreview);
    };
  }, [resultPreview]);

  // Re-render transformed preview whenever rotation/flip changes
  useEffect(() => {
    if (!loadedImg) return;
    const isSwapped = rotation % 180 !== 0;
    const w = isSwapped ? loadedImg.naturalHeight : loadedImg.naturalWidth;
    const h = isSwapped ? loadedImg.naturalWidth : loadedImg.naturalHeight;

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    ctx.drawImage(loadedImg, -loadedImg.naturalWidth / 2, -loadedImg.naturalHeight / 2);
    ctx.restore();

    setTransformedDims({ w, h });
    setTransformedCanvasUrl(canvas.toDataURL('image/png'));
  }, [loadedImg, rotation, flipH, flipV]);

  const handleFileSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    setResultBlob(null);
    setResultPreview(null);
    try {
      const loaded = await loadImageFromFile(file);
      setSourceFile(file);
      setSourceObjUrl(loaded.objectUrl);
      setLoadedImg(loaded.image);
      setRotation(0);
      setFlipH(false);
      setFlipV(false);
      setCrop({ x: 0.1, y: 0.1, w: 0.8, h: 0.8 });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดภาพได้');
    }
  };

  const clamp = (val: number, min: number, max: number) => Math.max(min, Math.min(max, val));

  const handlePointerDown = (
    e: React.PointerEvent,
    type: 'move' | 'nw' | 'ne' | 'sw' | 'se',
  ) => {
    e.preventDefault();
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragRef.current = {
      type,
      startX: e.clientX,
      startY: e.clientY,
      orig: { ...crop },
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    const container = containerRef.current;
    if (!drag || !container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const dx = (e.clientX - drag.startX) / rect.width;
    const dy = (e.clientY - drag.startY) / rect.height;
    const minSize = 0.08;
    const o = drag.orig;

    if (drag.type === 'move') {
      const nextX = clamp(o.x + dx, 0, 1 - o.w);
      const nextY = clamp(o.y + dy, 0, 1 - o.h);
      setCrop({ ...o, x: nextX, y: nextY });
    } else if (drag.type === 'se') {
      const nextW = clamp(o.w + dx, minSize, 1 - o.x);
      const nextH = clamp(o.h + dy, minSize, 1 - o.y);
      setCrop({ ...o, w: nextW, h: nextH });
    } else if (drag.type === 'nw') {
      const right = o.x + o.w;
      const bottom = o.y + o.h;
      const nextX = clamp(o.x + dx, 0, right - minSize);
      const nextY = clamp(o.y + dy, 0, bottom - minSize);
      setCrop({ x: nextX, y: nextY, w: right - nextX, h: bottom - nextY });
    } else if (drag.type === 'ne') {
      const bottom = o.y + o.h;
      const nextW = clamp(o.w + dx, minSize, 1 - o.x);
      const nextY = clamp(o.y + dy, 0, bottom - minSize);
      setCrop({ x: o.x, y: nextY, w: nextW, h: bottom - nextY });
    } else if (drag.type === 'sw') {
      const right = o.x + o.w;
      const nextX = clamp(o.x + dx, 0, right - minSize);
      const nextH = clamp(o.h + dy, minSize, 1 - o.y);
      setCrop({ x: nextX, y: o.y, w: right - nextX, h: nextH });
    }
  };

  const handlePointerUp = () => {
    dragRef.current = null;
  };

  const applyCrop = async () => {
    if (!loadedImg) return;
    setError(null);
    try {
      const isSwapped = rotation % 180 !== 0;
      const fullW = isSwapped ? loadedImg.naturalHeight : loadedImg.naturalWidth;
      const fullH = isSwapped ? loadedImg.naturalWidth : loadedImg.naturalHeight;

      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = fullW;
      tempCanvas.height = fullH;
      const tCtx = tempCanvas.getContext('2d');
      if (!tCtx) throw new Error('ไม่สามารถเข้าถึง Canvas ได้');

      tCtx.save();
      tCtx.translate(fullW / 2, fullH / 2);
      tCtx.rotate((rotation * Math.PI) / 180);
      tCtx.scale(flipH ? -1 : 1, flipV ? -1 : 1);
      tCtx.drawImage(loadedImg, -loadedImg.naturalWidth / 2, -loadedImg.naturalHeight / 2);
      tCtx.restore();

      const sx = Math.round(crop.x * fullW);
      const sy = Math.round(crop.y * fullH);
      const sw = Math.max(1, Math.round(crop.w * fullW));
      const sh = Math.max(1, Math.round(crop.h * fullH));

      const outCanvas = document.createElement('canvas');
      outCanvas.width = sw;
      outCanvas.height = sh;
      const oCtx = outCanvas.getContext('2d');
      if (!oCtx) throw new Error('ไม่สามารถสร้าง Canvas ผลลัพธ์ได้');

      if (outputMime === 'image/jpeg') {
        oCtx.fillStyle = '#FFFFFF';
        oCtx.fillRect(0, 0, sw, sh);
      }
      oCtx.drawImage(tempCanvas, sx, sy, sw, sh, 0, 0, sw, sh);

      const blob = await canvasToBlob(outCanvas, outputMime, outputMime === 'image/jpeg' ? 0.92 : undefined);
      const url = URL.createObjectURL(blob);
      setResultBlob(blob);
      setResultPreview(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถครอบตัดภาพได้');
    }
  };

  const ext = outputMime === 'image/jpeg' ? 'jpg' : 'png';
  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-cropped.${ext}` : `cropped.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFileSelected}
        />

        <ErrorBox message={error} />

        {transformedCanvasUrl && (
          <div className="space-y-5">
            {/* Transform toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 270) % 360)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>หมุนซ้าย 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRotation((r) => (r + 90) % 360)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>หมุนขวา 90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipH((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    flipH
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>กลับซ้าย-ขวา</span>
                </button>
                <button
                  type="button"
                  onClick={() => setFlipV((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
                    flipV
                      ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>กลับบน-ล่าง</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setCrop({ x: 0, y: 0, w: 1, h: 1 })}
                className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
              >
                เลือกเต็มภาพ
              </button>
            </div>

            {/* Interactive Crop Canvas */}
            <div className="flex flex-col items-center">
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2 tabular-nums">
                ลากกรอบสี่เหลี่ยมเพื่อย้าย หรือดึงมุมทั้ง 4 เพื่อปรับขนาด · พื้นที่เลือก:{' '}
                {Math.round(crop.w * transformedDims.w)} × {Math.round(crop.h * transformedDims.h)} px
              </p>

              <div
                ref={containerRef}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="relative inline-block max-w-full select-none touch-none overflow-hidden rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-900"
              >
                <img
                  src={transformedCanvasUrl}
                  alt="พื้นที่ครอบตัดภาพ"
                  draggable={false}
                  className="block max-h-[420px] w-auto max-w-full pointer-events-none"
                />

                {/* Dimmed overlay outside crop box using box-shadow */}
                <div
                  onPointerDown={(e) => handlePointerDown(e, 'move')}
                  style={{
                    left: `${crop.x * 100}%`,
                    top: `${crop.y * 100}%`,
                    width: `${crop.w * 100}%`,
                    height: `${crop.h * 100}%`,
                    boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.55)',
                  }}
                  className="absolute cursor-move border-2 border-teal-400"
                >
                  {/* 4 Corner handles */}
                  <button
                    type="button"
                    aria-label="ปรับมุมบนซ้าย"
                    onPointerDown={(e) => handlePointerDown(e, 'nw')}
                    className="absolute -left-2 -top-2 h-4 w-4 rounded-sm border border-white bg-teal-500 cursor-nwse-resize"
                  />
                  <button
                    type="button"
                    aria-label="ปรับมุมบนขวา"
                    onPointerDown={(e) => handlePointerDown(e, 'ne')}
                    className="absolute -right-2 -top-2 h-4 w-4 rounded-sm border border-white bg-teal-500 cursor-nesw-resize"
                  />
                  <button
                    type="button"
                    aria-label="ปรับมุมล่างซ้าย"
                    onPointerDown={(e) => handlePointerDown(e, 'sw')}
                    className="absolute -left-2 -bottom-2 h-4 w-4 rounded-sm border border-white bg-teal-500 cursor-nesw-resize"
                  />
                  <button
                    type="button"
                    aria-label="ปรับมุมล่างขวา"
                    onPointerDown={(e) => handlePointerDown(e, 'se')}
                    className="absolute -right-2 -bottom-2 h-4 w-4 rounded-sm border border-white bg-teal-500 cursor-nwse-resize"
                  />
                </div>
              </div>
            </div>

            {/* Action bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="crop-mime" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  บันทึกเป็น:
                </label>
                <select
                  id="crop-mime"
                  value={outputMime}
                  onChange={(e) => setOutputMime(e.target.value as 'image/png' | 'image/jpeg')}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100"
                >
                  <option value="image/png">PNG</option>
                  <option value="image/jpeg">JPG</option>
                </select>
              </div>

              <button
                type="button"
                onClick={() => void applyCrop()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 px-5 py-2 text-sm font-medium text-white transition-colors"
              >
                ครอบตัดและสร้างภาพตัวอย่าง
              </button>
            </div>

            {sourceFile && resultBlob && resultPreview && (
              <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
                <BeforeAfterSize beforeBytes={sourceFile.size} afterBytes={resultBlob.size} />
                <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-4">
                  <img
                    src={resultPreview}
                    alt="ภาพผลลัพธ์หลังครอบตัด"
                    className="max-h-72 w-auto rounded-lg object-contain bg-slate-100 dark:bg-slate-950"
                  />
                  <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลดภาพที่ครอบตัดแล้ว" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
