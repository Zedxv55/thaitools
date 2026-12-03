import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

const PRESET_KB = [50, 100, 200, 300, 500, 1024];

export default function CompressImageToKbTool() {
  const tool = getToolBySlug('compress-image-to-kb')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetKb, setTargetKb] = useState<number>(200);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/webp'>('image/jpeg');
  const [allowResize, setAllowResize] = useState<boolean>(true);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState<string | null>(null);
  const [summaryNote, setSummaryNote] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (resultPreview) URL.revokeObjectURL(resultPreview);
    };
  }, [resultPreview]);

  const runCompression = async (
    file: File,
    kb: number,
    format: 'image/jpeg' | 'image/webp',
    resizeIfNeeded: boolean,
  ) => {
    if (!Number.isFinite(kb) || kb < 10 || kb > 10240) {
      setError('กรุณาระบุขนาดเป้าหมายระหว่าง 10 ถึง 10,240 KB');
      return;
    }

    setProcessing(true);
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;
      const targetBytes = kb * 1024;

      if (file.size <= targetBytes && (file.type === format || format === 'image/jpeg')) {
        // Still re-encode nicely if target format matches or if smaller
      }

      const drawAtScale = async (scale: number, quality: number): Promise<Blob> => {
        const w = Math.max(16, Math.round(loaded.width * scale));
        const h = Math.max(16, Math.round(loaded.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');
        if (format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(loaded.image, 0, 0, w, h);
        return canvasToBlob(canvas, format, quality);
      };

      let bestBlob: Blob | null = null;
      let usedScale = 1;
      let usedQuality = 0.92;

      const scales = resizeIfNeeded ? [1, 0.85, 0.7, 0.55, 0.4, 0.3, 0.2] : [1];
      for (const s of scales) {
        let low = 0.08;
        let high = 0.96;
        let bestAtScale: Blob | null = null;
        let bestQ = low;

        for (let iter = 0; iter < 7; iter++) {
          const mid = (low + high) / 2;
          const candidate = await drawAtScale(s, mid);
          if (candidate.size <= targetBytes) {
            bestAtScale = candidate;
            bestQ = mid;
            low = mid;
          } else {
            high = mid;
          }
        }

        if (bestAtScale) {
          bestBlob = bestAtScale;
          usedScale = s;
          usedQuality = bestQ;
          break;
        }
      }

      if (!bestBlob) {
        bestBlob = await drawAtScale(scales[scales.length - 1], 0.1);
        usedScale = scales[scales.length - 1];
        usedQuality = 0.1;
        setError(`ภาพมีรายละเอียดสูงมาก สามารถย่อได้เล็กสุดที่ ${(bestBlob.size / 1024).toFixed(1)} KB`);
      }

      const outUrl = URL.createObjectURL(bestBlob);
      setResultBlob(bestBlob);
      setResultPreview(outUrl);
      setSummaryNote(
        `ความละเอียด ${Math.round(loaded.width * usedScale)}×${Math.round(loaded.height * usedScale)} px · คุณภาพ ~${Math.round(usedQuality * 100)}%`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถบีบอัดรูปภาพได้');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      setProcessing(false);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSourceFile(f);
    await runCompression(f, targetKb, outputFormat, allowResize);
  };

  const ext = outputFormat === 'image/webp' ? 'webp' : 'jpg';
  const outFilename = sourceFile ? `${stripFileExtension(sourceFile.name)}-${targetKb}kb.${ext}` : `image-${targetKb}kb.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFilesSelected}
        />

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="target-kb" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                ขนาดไฟล์เป้าหมายสูงสุด (KB)
              </label>
              <input
                id="target-kb"
                type="number"
                min={10}
                max={10240}
                value={targetKb}
                onChange={(e) => setTargetKb(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-code tabular-nums text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label htmlFor="kb-format" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                รูปแบบไฟล์ปลายทาง
              </label>
              <select
                id="kb-format"
                value={outputFormat}
                onChange={(e) => setOutputFormat(e.target.value as 'image/jpeg' | 'image/webp')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="image/jpeg">JPG (แนะนำสำหรับเว็บราชการ/สมัครงาน)</option>
                <option value="image/webp">WEBP (คมชัดกว่าในขนาด KB เท่ากัน)</option>
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={allowResize}
                  onChange={(e) => setAllowResize(e.target.checked)}
                  className="h-4 w-4 accent-teal-600 rounded"
                />
                <span>ลดความกว้าง-สูงอัตโนมัติถ้ายังเกินเป้า</span>
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-500 dark:text-slate-400">ค่าที่พบบ่อย:</span>
            {PRESET_KB.map((kb) => (
              <button
                key={kb}
                type="button"
                onClick={() => {
                  setTargetKb(kb);
                  if (sourceFile) void runCompression(sourceFile, kb, outputFormat, allowResize);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-mono-code transition-colors ${
                  targetKb === kb
                    ? 'border-teal-600 bg-teal-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-teal-500'
                }`}
              >
                {kb >= 1024 ? '1 MB' : `${kb} KB`}
              </button>
            ))}
            {sourceFile && (
              <button
                type="button"
                disabled={processing}
                onClick={() => void runCompression(sourceFile, targetKb, outputFormat, allowResize)}
                className="ml-auto rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-4 py-1.5 text-xs sm:text-sm font-medium text-white"
              >
                {processing ? 'กำลังคำนวณขนาด...' : 'บีบอัดใหม่'}
              </button>
            )}
          </div>
        </div>

        <ErrorBox message={error} />

        {sourceFile && resultBlob && resultPreview && (
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <BeforeAfterSize beforeBytes={sourceFile.size} afterBytes={resultBlob.size} label={summaryNote} />

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
              <img
                src={resultPreview}
                alt="ภาพผลลัพธ์ที่บีบอัดแล้ว"
                className="max-h-72 mx-auto object-contain rounded-lg bg-slate-100 dark:bg-slate-950"
              />
              <div className="flex justify-end">
                <DownloadButton blob={resultBlob} filename={outFilename} label={`ดาวน์โหลด (${(resultBlob.size / 1024).toFixed(1)} KB)`} />
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
