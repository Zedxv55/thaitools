import { useEffect, useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

type FitMode = 'stretch' | 'cover' | 'contain';
type OutputMime = 'image/jpeg' | 'image/png' | 'image/webp';

export default function ImageResizeTool() {
  const tool = getToolBySlug('image-resize')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [origSize, setOrigSize] = useState<{ w: number; h: number } | null>(null);
  const [width, setWidth] = useState<number>(800);
  const [height, setHeight] = useState<number>(800);
  const [lockRatio, setLockRatio] = useState<boolean>(true);
  const [fitMode, setFitMode] = useState<FitMode>('cover');
  const [outputMime, setOutputMime] = useState<OutputMime>('image/jpeg');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultPreview) URL.revokeObjectURL(resultPreview);
    };
  }, [resultPreview]);

  const processResize = async (
    file: File,
    targetW: number,
    targetH: number,
    mode: FitMode,
    mime: OutputMime,
  ) => {
    if (targetW < 1 || targetH < 1 || targetW > 8000 || targetH > 8000) {
      setError('ความกว้างและความสูงต้องอยู่ระหว่าง 1 ถึง 8,000 พิกเซล');
      return;
    }
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('ไม่สามารถเข้าถึง Canvas ได้');

      if (mime === 'image/jpeg' || mode === 'contain') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetW, targetH);
      }

      if (mode === 'stretch') {
        ctx.drawImage(loaded.image, 0, 0, targetW, targetH);
      } else if (mode === 'cover') {
        const scale = Math.max(targetW / loaded.width, targetH / loaded.height);
        const drawW = loaded.width * scale;
        const drawH = loaded.height * scale;
        const dx = (targetW - drawW) / 2;
        const dy = (targetH - drawH) / 2;
        ctx.drawImage(loaded.image, dx, dy, drawW, drawH);
      } else {
        const scale = Math.min(targetW / loaded.width, targetH / loaded.height);
        const drawW = loaded.width * scale;
        const drawH = loaded.height * scale;
        const dx = (targetW - drawW) / 2;
        const dy = (targetH - drawH) / 2;
        ctx.drawImage(loaded.image, dx, dy, drawW, drawH);
      }

      const blob = await canvasToBlob(canvas, mime, mime === 'image/png' ? undefined : 0.9);
      const url = URL.createObjectURL(blob);
      setResultBlob(blob);
      setResultPreview(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถย่อขนาดภาพได้');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
    }
  };

  const handleFileSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    try {
      const loaded = await loadImageFromFile(file);
      URL.revokeObjectURL(loaded.objectUrl);
      setSourceFile(file);
      setOrigSize({ w: loaded.width, h: loaded.height });
      setWidth(loaded.width);
      setHeight(loaded.height);
      await processResize(file, loaded.width, loaded.height, fitMode, outputMime);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านขนาดภาพได้');
    }
  };

  const handleWidthChange = (nextW: number) => {
    setWidth(nextW);
    if (lockRatio && origSize && origSize.w > 0 && nextW > 0) {
      setHeight(Math.max(1, Math.round((nextW / origSize.w) * origSize.h)));
    }
  };

  const handleHeightChange = (nextH: number) => {
    setHeight(nextH);
    if (lockRatio && origSize && origSize.h > 0 && nextH > 0) {
      setWidth(Math.max(1, Math.round((nextH / origSize.h) * origSize.w)));
    }
  };

  const applyPreset = (ratioW: number, ratioH: number, targetWidth: number) => {
    setLockRatio(false);
    const targetHeight = Math.round((targetWidth * ratioH) / ratioW);
    setWidth(targetWidth);
    setHeight(targetHeight);
    if (sourceFile) {
      void processResize(sourceFile, targetWidth, targetHeight, fitMode, outputMime);
    }
  };

  const ext = outputMime === 'image/png' ? 'png' : outputMime === 'image/webp' ? 'webp' : 'jpg';
  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-${width}x${height}.${ext}` : `resized.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFileSelected}
        />

        {origSize && (
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 tabular-nums">
            ขนาดต้นฉบับ: <strong className="text-slate-900 dark:text-slate-100">{origSize.w} × {origSize.h} px</strong>
          </p>
        )}

        {/* Controls */}
        <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="flex-1 min-w-[120px]">
              <label htmlFor="resize-width" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                ความกว้าง (px)
              </label>
              <input
                id="resize-width"
                type="number"
                min={1}
                max={8000}
                value={width}
                onChange={(e) => handleWidthChange(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={() => setLockRatio((v) => !v)}
              aria-pressed={lockRatio}
              aria-label={lockRatio ? 'ปลดล็อกอัตราส่วน' : 'ล็อกอัตราส่วน'}
              title={lockRatio ? 'กำลังล็อกอัตราส่วนเดิม' : 'ปลดล็อกอัตราส่วน'}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${
                lockRatio
                  ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
              }`}
            >
              {lockRatio ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              <span>{lockRatio ? 'ล็อกสัดส่วน' : 'อิสระ'}</span>
            </button>

            <div className="flex-1 min-w-[120px]">
              <label htmlFor="resize-height" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                ความสูง (px)
              </label>
              <input
                id="resize-height"
                type="number"
                min={1}
                max={8000}
                value={height}
                onChange={(e) => handleHeightChange(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">พรีเซ็ตยอดนิยม:</span>
            <button
              type="button"
              onClick={() => applyPreset(1, 1, 1000)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              1:1 (1000×1000)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(16, 9, 1280)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              16:9 (1280×720)
            </button>
            <button
              type="button"
              onClick={() => applyPreset(4, 3, 1200)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
            >
              4:3 (1200×900)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="fit-mode" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                วิธีจัดวางภาพเมื่อสัดส่วนเปลี่ยน
              </label>
              <select
                id="fit-mode"
                value={fitMode}
                onChange={(e) => setFitMode(e.target.value as FitMode)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="cover">Cover (ขยายเต็มกรอบ ตัดขอบส่วนเกิน)</option>
                <option value="contain">Contain (พอดีกรอบ เติมพื้นหลังขาว)</option>
                <option value="stretch">Stretch (ยืดให้เต็มขนาดที่กำหนด)</option>
              </select>
            </div>

            <div>
              <label htmlFor="resize-mime" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                นามสกุลไฟล์ผลลัพธ์
              </label>
              <select
                id="resize-mime"
                value={outputMime}
                onChange={(e) => setOutputMime(e.target.value as OutputMime)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="image/jpeg">JPG</option>
                <option value="image/png">PNG</option>
                <option value="image/webp">WEBP</option>
              </select>
            </div>
          </div>

          <button
            type="button"
            disabled={!sourceFile}
            onClick={() => sourceFile && void processResize(sourceFile, width, height, fitMode, outputMime)}
            className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-4 py-2 text-sm font-medium text-white transition-colors"
          >
            ปรับขนาดภาพ
          </button>
        </div>

        <ErrorBox message={error} />

        {sourceFile && resultBlob && resultPreview && (
          <div className="space-y-4">
            <BeforeAfterSize
              beforeBytes={sourceFile.size}
              afterBytes={resultBlob.size}
              label={`ขนาดผลลัพธ์: ${width} × ${height} px`}
            />
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 flex flex-col items-center gap-4">
              <img
                src={resultPreview}
                alt="ภาพหลังย่อขนาด"
                className="max-h-80 w-auto rounded-lg object-contain bg-slate-100 dark:bg-slate-950"
              />
              <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลดภาพที่ปรับขนาดแล้ว" />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
