import { useEffect, useState } from 'react';
import { Archive, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { canvasToBlob, formatBytes, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

interface CompressedItem {
  id: string;
  originalFile: File;
  compressedBlob: Blob;
  previewUrl: string;
  width: number;
  height: number;
  outputFilename: string;
}

type OutputMode = 'keep' | 'image/jpeg' | 'image/webp';

export default function ImageCompressTool() {
  const tool = getToolBySlug('image-compress')!;
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState<number>(78);
  const [outputMode, setOutputMode] = useState<OutputMode>('image/jpeg');
  const [results, setResults] = useState<CompressedItem[]>([]);
  const [processing, setProcessing] = useState(false);
  const [zipping, setZipping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      results.forEach((item) => URL.revokeObjectURL(item.previewUrl));
    };
  }, [results]);

  const runCompression = async (inputFiles: File[], qual: number, mode: OutputMode) => {
    if (inputFiles.length === 0) return;
    setProcessing(true);
    setError(null);

    const nextItems: CompressedItem[] = [];
    try {
      for (let i = 0; i < inputFiles.length; i++) {
        const file = inputFiles[i];
        const loaded = await loadImageFromFile(file);
        try {
          const canvas = document.createElement('canvas');
          canvas.width = loaded.width;
          canvas.height = loaded.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('ไม่สามารถเข้าถึง Canvas 2D ได้');

          let targetMime: 'image/jpeg' | 'image/webp' | 'image/png' = 'image/jpeg';
          if (mode === 'keep') {
            targetMime =
              file.type === 'image/webp'
                ? 'image/webp'
                : file.type === 'image/png'
                  ? 'image/png'
                  : 'image/jpeg';
          } else {
            targetMime = mode;
          }

          if (targetMime === 'image/jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          ctx.drawImage(loaded.image, 0, 0);
          const blob = await canvasToBlob(
            canvas,
            targetMime,
            targetMime === 'image/png' ? undefined : qual / 100,
          );
          const ext = targetMime === 'image/webp' ? 'webp' : targetMime === 'image/png' ? 'png' : 'jpg';
          const previewUrl = URL.createObjectURL(blob);

          nextItems.push({
            id: `${file.name}-${file.size}-${i}`,
            originalFile: file,
            compressedBlob: blob,
            previewUrl,
            width: loaded.width,
            height: loaded.height,
            outputFilename: `${stripFileExtension(file.name)}-compressed.${ext}`,
          });
        } finally {
          URL.revokeObjectURL(loaded.objectUrl);
        }

        // Yield to UI thread so browser stays responsive during batch compression
        await new Promise((r) => window.setTimeout(r, 0));
      }

      setResults((prev) => {
        prev.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        return nextItems;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการบีบอัดภาพ');
    } finally {
      setProcessing(false);
    }
  };

  const handleFilesSelected = (selected: File[]) => {
    const merged = [...files, ...selected].slice(0, 20);
    setFiles(merged);
    void runCompression(merged, quality, outputMode);
  };

  const handleRemoveFile = (idx: number) => {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
    if (next.length === 0) {
      results.forEach((r) => URL.revokeObjectURL(r.previewUrl));
      setResults([]);
    } else {
      void runCompression(next, quality, outputMode);
    }
  };

  const handleDownloadZip = async () => {
    if (results.length === 0) return;
    setZipping(true);
    setError(null);
    try {
      const { default: JSZip } = await import('jszip');
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const item of results) {
        let name = item.outputFilename;
        if (usedNames.has(name)) {
          name = `${Date.now()}-${name}`;
        }
        usedNames.add(name);
        zip.file(name, item.compressedBlob);
      }
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerBlobDownload(zipBlob, 'compressed-images.zip');
    } catch {
      setError('ไม่สามารถสร้างไฟล์ ZIP ได้ กรุณาลองดาวน์โหลดทีละไฟล์');
    } finally {
      setZipping(false);
    }
  };

  const totalBefore = results.reduce((sum, item) => sum + item.originalFile.size, 0);
  const totalAfter = results.reduce((sum, item) => sum + item.compressedBlob.size, 0);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          maxFiles={20}
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFilesSelected}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="compress-quality" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                ระดับคุณภาพ (Quality)
              </label>
              <span className="text-sm font-semibold tabular-nums text-teal-700 dark:text-teal-400">{quality}%</span>
            </div>
            <input
              id="compress-quality"
              type="range"
              min={10}
              max={100}
              step={5}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              แนะนำ 70%–85% เพื่อความคมชัดและขนาดไฟล์ที่ลดลงอย่างมาก
            </p>
          </div>

          <div>
            <label htmlFor="compress-output" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              รูปแบบไฟล์ผลลัพธ์
            </label>
            <select
              id="compress-output"
              value={outputMode}
              onChange={(e) => setOutputMode(e.target.value as OutputMode)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            >
              <option value="image/jpeg">แปลงเป็น JPG (แนะนำ ลดขนาดได้มาก)</option>
              <option value="image/webp">แปลงเป็น WEBP (เล็กที่สุด)</option>
              <option value="keep">คงนามสกุลเดิมของแต่ละไฟล์</option>
            </select>
          </div>
        </div>

        {files.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={processing}
              onClick={() => void runCompression(files, quality, outputMode)}
              className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              {processing ? 'กำลังบีบอัดภาพ...' : `บีบอัดใหม่ด้วยค่าปัจจุบัน (${files.length} ไฟล์)`}
            </button>

            {results.length > 1 && (
              <button
                type="button"
                disabled={zipping || processing}
                onClick={() => void handleDownloadZip()}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-100 transition-colors"
              >
                <Archive className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                <span>{zipping ? 'กำลังสร้าง ZIP...' : 'ดาวน์โหลดทั้งหมด (.ZIP)'}</span>
              </button>
            )}
          </div>
        )}

        <ErrorBox message={error} />

        {results.length > 0 && (
          <div className="space-y-4">
            <BeforeAfterSize
              beforeBytes={totalBefore}
              afterBytes={totalAfter}
              label={`สรุปรวมทั้งหมด ${results.length} ไฟล์`}
            />

            <div className="space-y-3">
              {results.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 p-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.previewUrl}
                      alt={item.outputFilename}
                      className="h-14 w-14 shrink-0 rounded-lg object-cover bg-slate-100 dark:bg-slate-800"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.outputFilename}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                        {item.width}×{item.height} px · {formatBytes(item.originalFile.size)} →{' '}
                        <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                          {formatBytes(item.compressedBlob.size)}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <DownloadButton
                      blob={item.compressedBlob}
                      filename={item.outputFilename}
                      label="ดาวน์โหลด"
                      variant="secondary"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveFile(idx)}
                      aria-label={`ลบไฟล์ ${item.originalFile.name}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:text-rose-600 hover:border-rose-300 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
