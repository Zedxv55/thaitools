import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes } from '../../../utils/fileUtils';

interface ExifSummary {
  cameraMake?: string;
  cameraModel?: string;
  lensModel?: string;
  dateTime?: string;
  exposureTime?: string;
  fNumber?: string;
  iso?: string;
  focalLength?: string;
  dimensions?: string;
  latitude?: number;
  longitude?: number;
  software?: string;
  allEntries: Array<[string, string]>;
}

function formatExifValue(val: unknown): string {
  if (val === null || val === undefined) return '';
  if (val instanceof Date) return val.toLocaleString('th-TH');
  if (Array.isArray(val)) return val.map(String).join(', ');
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

export default function ExifViewerTool() {
  const tool = getToolBySlug('exif-viewer')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [summary, setSummary] = useState<ExifSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setLoading(true);
    setError(null);
    setSummary(null);

    const url = URL.createObjectURL(file);
    setPreviewUrl(url);

    try {
      const exifr = await import('exifr');
      const data = (await exifr.parse(file, { gps: true })) as Record<string, unknown> | undefined;
      const gps = await exifr.gps(file).catch(() => undefined);

      if (!data && !gps) {
        setSummary({ allEntries: [] });
        return;
      }

      const safeData = data ?? {};
      const allEntries = Object.entries(safeData)
        .filter(([, v]) => v !== undefined && v !== null && !(v instanceof Uint8Array))
        .slice(0, 60)
        .map(([k, v]) => [k, formatExifValue(v)] as [string, string]);

      const exp = typeof safeData.ExposureTime === 'number'
        ? safeData.ExposureTime < 1
          ? `1/${Math.round(1 / safeData.ExposureTime)} วินาที`
          : `${safeData.ExposureTime} วินาที`
        : undefined;

      setSummary({
        cameraMake: safeData.Make ? String(safeData.Make) : undefined,
        cameraModel: safeData.Model ? String(safeData.Model) : undefined,
        lensModel: safeData.LensModel ? String(safeData.LensModel) : undefined,
        dateTime: safeData.DateTimeOriginal ? formatExifValue(safeData.DateTimeOriginal) : undefined,
        exposureTime: exp,
        fNumber: typeof safeData.FNumber === 'number' ? `f/${safeData.FNumber}` : undefined,
        iso: safeData.ISO ? `ISO ${safeData.ISO}` : undefined,
        focalLength: typeof safeData.FocalLength === 'number' ? `${safeData.FocalLength} mm` : undefined,
        dimensions:
          safeData.ExifImageWidth && safeData.ExifImageHeight
            ? `${safeData.ExifImageWidth} × ${safeData.ExifImageHeight} px`
            : undefined,
        latitude: gps?.latitude,
        longitude: gps?.longitude,
        software: safeData.Software ? String(safeData.Software) : undefined,
        allEntries,
      });
    } catch {
      setError('ไม่สามารถอ่านข้อมูล EXIF จากไฟล์นี้ได้ (ไฟล์อาจถูกลบ Metadata แล้วหรือไม่รองรับ)');
    } finally {
      setLoading(false);
    }
  };

  const gpsText =
    summary?.latitude !== undefined && summary?.longitude !== undefined
      ? `${summary.latitude.toFixed(6)}, ${summary.longitude.toFixed(6)}`
      : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/heic,image/tiff,.jpg,.jpeg,.png,.webp,.heic"
          allowedExtensionsLabel="JPG, PNG, WEBP, HEIC (ข้อมูลทั้งหมดอ่านในเครื่อง 100%)"
          onFilesSelected={(files) => void handleFiles(files)}
        />

        {loading && <p className="text-sm text-slate-600 dark:text-slate-300">กำลังอ่านข้อมูล EXIF...</p>}
        <ErrorBox message={error} />

        {sourceFile && summary && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
              {previewUrl && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-3">
                  <img src={previewUrl} alt="ภาพตัวอย่าง" className="max-h-56 mx-auto rounded" />
                  <p className="mt-2 text-xs text-center text-slate-500">
                    {sourceFile.name} ({formatBytes(sourceFile.size)})
                  </p>
                </div>
              )}

              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  ['กล้อง / ผู้ผลิต', [summary.cameraMake, summary.cameraModel].filter(Boolean).join(' ') || 'ไม่พบข้อมูล'],
                  ['เลนส์', summary.lensModel || 'ไม่พบข้อมูล'],
                  ['วันเวลาที่ถ่าย', summary.dateTime || 'ไม่พบข้อมูล'],
                  ['ค่าแสง / รูรับแสง / ISO', [summary.exposureTime, summary.fNumber, summary.iso, summary.focalLength].filter(Boolean).join(' · ') || 'ไม่พบข้อมูล'],
                  ['ขนาดภาพใน EXIF', summary.dimensions || 'ไม่พบข้อมูล'],
                  ['ซอฟต์แวร์', summary.software || 'ไม่พบข้อมูล'],
                ].map(([label, val]) => (
                  <div key={label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
                    <div className="text-xs text-slate-500 dark:text-slate-400">{label}</div>
                    <div className="mt-1 text-sm font-medium text-slate-900 dark:text-slate-100 break-words">{val}</div>
                  </div>
                ))}
              </div>
            </div>

            {gpsText ? (
              <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-amber-800 dark:text-amber-300">พบพิกัด GPS ในภาพถ่าย</div>
                  <div className="text-sm font-mono text-amber-950 dark:text-amber-100 mt-0.5">{gpsText}</div>
                </div>
                <CopyButton text={gpsText} label="คัดลอกพิกัด GPS" />
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 px-4 py-3 text-sm text-slate-600 dark:text-slate-300">
                ไม่พบพิกัด GPS ฝังอยู่ในไฟล์ภาพนี้
              </div>
            )}

            {summary.allEntries.length > 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2.5 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    รายการ Tag ทั้งหมด ({summary.allEntries.length})
                  </span>
                  <CopyButton
                    text={summary.allEntries.map(([k, v]) => `${k}: ${v}`).join('\n')}
                    label="คัดลอกทั้งหมด"
                  />
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {summary.allEntries.map(([k, v]) => (
                    <div key={k} className="grid grid-cols-3 gap-3 px-4 py-2 text-xs">
                      <span className="font-mono font-medium text-slate-700 dark:text-slate-300 truncate">{k}</span>
                      <span className="col-span-2 text-slate-600 dark:text-slate-400 break-all">{v}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 text-sm text-slate-600 dark:text-slate-300">
                ไฟล์ภาพนี้ไม่มีข้อมูล EXIF ฝังอยู่ (อาจเป็นภาพจากแชต โซเชียล หรือภาพที่ถูกลบ Metadata แล้ว)
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
