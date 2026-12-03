import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { stripFileExtension } from '../../../utils/fileUtils';

interface ConvertedItem {
  name: string;
  originalSize: number;
  blob: Blob;
  previewUrl: string;
}

export default function HeicToJpgTool() {
  const tool = getToolBySlug('heic-to-jpg')!;
  const [items, setItems] = useState<ConvertedItem[]>([]);
  const [targetType, setTargetType] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [quality, setQuality] = useState<number>(90);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
    };
  }, [items]);

  const handleFilesSelected = async (files: File[]) => {
    setProcessing(true);
    setError(null);
    items.forEach((it) => URL.revokeObjectURL(it.previewUrl));
    setItems([]);

    try {
      const heic2anyModule = await import('heic2any');
      const heic2any = heic2anyModule.default;
      const results: ConvertedItem[] = [];
      const ext = targetType === 'image/png' ? 'png' : 'jpg';

      for (const file of files) {
        const converted = await heic2any({
          blob: file,
          toType: targetType,
          quality: quality / 100,
        });
        const outBlob = Array.isArray(converted) ? converted[0] : converted;
        results.push({
          name: `${stripFileExtension(file.name)}.${ext}`,
          originalSize: file.size,
          blob: outBlob,
          previewUrl: URL.createObjectURL(outBlob),
        });
      }
      setItems(results);
    } catch {
      setError('ไม่สามารถแปลงไฟล์ได้ กรุณาตรวจสอบว่าเป็นไฟล์ภาพ HEIC/HEIF จาก iPhone/iPad ที่ไม่เสียหาย');
    } finally {
      setProcessing(false);
    }
  };

  const handleDownloadAllZip = async () => {
    if (items.length === 0) return;
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    items.forEach((it) => zip.file(it.name, it.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(zipBlob, 'heic-converted-images.zip');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept=".heic,.heif,image/heic,image/heif"
          multiple
          maxFiles={10}
          maxSizeBytes={30 * 1024 * 1024}
          allowedExtensionsLabel="HEIC, HEIF (สูงสุด 10 ไฟล์)"
          onFilesSelected={handleFilesSelected}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <label htmlFor="heic-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              รูปแบบไฟล์ปลายทาง
            </label>
            <select
              id="heic-target"
              value={targetType}
              onChange={(e) => setTargetType(e.target.value as 'image/jpeg' | 'image/png')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="image/jpeg">JPG (แนะนำ · ใช้ได้กับทุกเว็บและเครื่อง)</option>
              <option value="image/png">PNG (คุณภาพสูงสุด ไม่บีบอัดเพิ่ม)</option>
            </select>
          </div>

          <div>
            <div className="flex justify-between text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              <label htmlFor="heic-quality">คุณภาพ JPG</label>
              <span className="font-mono-code tabular-nums">{quality}%</span>
            </div>
            <input
              id="heic-quality"
              type="range"
              min={50}
              max={100}
              step={5}
              disabled={targetType === 'image/png'}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="w-full accent-teal-600 disabled:opacity-40"
            />
          </div>
        </div>

        <ErrorBox message={error} />
        {processing && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังถอดรหัสไฟล์ HEIC ในเบราว์เซอร์...</p>}

        {items.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">แปลงสำเร็จ {items.length} ไฟล์</p>
              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => void handleDownloadAllZip()}
                  className="rounded-lg bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white"
                >
                  ดาวน์โหลดทั้งหมด (.ZIP)
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {items.map((item, idx) => (
                <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-3">
                  <img src={item.previewUrl} alt={item.name} className="h-44 w-full object-contain rounded-lg bg-slate-100 dark:bg-slate-950" />
                  <BeforeAfterSize beforeBytes={item.originalSize} afterBytes={item.blob.size} label={item.name} />
                  <div className="flex justify-end">
                    <DownloadButton blob={item.blob} filename={item.name} label="ดาวน์โหลด" />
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
