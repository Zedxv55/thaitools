import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

interface FilterState {
  brightness: number;
  contrast: number;
  saturate: number;
  grayscale: number;
  sepia: number;
  hueRotate: number;
}

const DEFAULT_FILTERS: FilterState = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  hueRotate: 0,
};

export default function ImageFiltersAdjustTool() {
  const tool = getToolBySlug('image-filters-adjust')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [outputFormat, setOutputFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/jpeg');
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
      setFilters(DEFAULT_FILTERS);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg) return;
    let active = true;
    const canvas = document.createElement('canvas');
    canvas.width = loadedImg.naturalWidth;
    canvas.height = loadedImg.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.filter = [
      `brightness(${filters.brightness}%)`,
      `contrast(${filters.contrast}%)`,
      `saturate(${filters.saturate}%)`,
      `grayscale(${filters.grayscale}%)`,
      `sepia(${filters.sepia}%)`,
      `hue-rotate(${filters.hueRotate}deg)`,
    ].join(' ');
    ctx.drawImage(loadedImg, 0, 0);

    canvasToBlob(canvas, outputFormat, outputFormat === 'image/png' ? undefined : 0.92)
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
        if (active) setError('ไม่สามารถเรนเดอร์ฟิลเตอร์ภาพได้');
      });

    return () => {
      active = false;
    };
  }, [loadedImg, filters, outputFormat]);

  const ext = outputFormat === 'image/png' ? 'png' : outputFormat === 'image/webp' ? 'webp' : 'jpg';
  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-filtered.${ext}` : `filtered.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดรูปภาพเพื่อปรับแสง สี และฟิลเตอร์"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-6 items-start">
            <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'ต้นฉบับ', state: DEFAULT_FILTERS },
                  { label: 'สว่างสดใส', state: { ...DEFAULT_FILTERS, brightness: 112, contrast: 108, saturate: 125 } },
                  { label: 'ขาวดำ', state: { ...DEFAULT_FILTERS, grayscale: 100, contrast: 115 } },
                  { label: 'วินเทจ', state: { ...DEFAULT_FILTERS, sepia: 65, contrast: 95, brightness: 105 } },
                  { label: 'ฟิล์มเข้ม', state: { ...DEFAULT_FILTERS, contrast: 128, saturate: 85, brightness: 94 } },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setFilters(preset.state)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium hover:border-teal-500"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {[
                { key: 'brightness', label: 'ความสว่าง', min: 30, max: 200, unit: '%' },
                { key: 'contrast', label: 'ความต่างระดับสี (Contrast)', min: 30, max: 200, unit: '%' },
                { key: 'saturate', label: 'ความอิ่มสี (Saturation)', min: 0, max: 220, unit: '%' },
                { key: 'grayscale', label: 'ขาวดำ (Grayscale)', min: 0, max: 100, unit: '%' },
                { key: 'sepia', label: 'ซีเปีย (Sepia)', min: 0, max: 100, unit: '%' },
                { key: 'hueRotate', label: 'หมุนเฉดสี (Hue)', min: -180, max: 180, unit: '°' },
              ].map((ctrl) => (
                <div key={ctrl.key}>
                  <div className="flex justify-between text-xs text-slate-700 dark:text-slate-300 mb-1">
                    <span>{ctrl.label}</span>
                    <span className="tabular-nums font-mono">
                      {filters[ctrl.key as keyof FilterState]}{ctrl.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={ctrl.min}
                    max={ctrl.max}
                    value={filters[ctrl.key as keyof FilterState]}
                    onChange={(e) =>
                      setFilters((prev) => ({
                        ...prev,
                        [ctrl.key]: Number(e.target.value),
                      }))
                    }
                    className="w-full accent-teal-600"
                  />
                </div>
              ))}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-700 space-y-3">
                <select
                  value={outputFormat}
                  onChange={(e) =>
                    setOutputFormat(e.target.value as 'image/jpeg' | 'image/png' | 'image/webp')
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/png">PNG (.png)</option>
                  <option value="image/webp">WebP (.webp)</option>
                </select>
                <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลดภาพ" className="w-full" />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-3 flex items-center justify-center min-h-[320px]">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="ตัวอย่างภาพหลังปรับฟิลเตอร์"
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
