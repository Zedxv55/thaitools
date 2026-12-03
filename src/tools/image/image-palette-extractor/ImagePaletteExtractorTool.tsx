import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { loadImageFromFile } from '../../../utils/fileUtils';
import { extractDominantColors, type PaletteSwatch } from '../../../utils/mediaUtils';

export default function ImagePaletteExtractorTool() {
  const tool = getToolBySlug('image-palette-extractor')!;
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [colorCount, setColorCount] = useState<number>(6);
  const [palette, setPalette] = useState<PaletteSwatch[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const analyzeImage = (img: HTMLImageElement, count: number) => {
    const maxDim = 240;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;
    setPalette(extractDominantColors(data, count));
  };

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(loaded.objectUrl);
      setLoadedImg(loaded.image);
      analyzeImage(loaded.image, colorCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสกัดชุดสีจากรูปภาพได้');
    }
  };

  useEffect(() => {
    if (loadedImg) analyzeImage(loadedImg, colorCount);
  }, [colorCount, loadedImg]);

  const cssVariables = palette
    .map((c, idx) => `--palette-${idx + 1}: ${c.hex};`)
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดรูปภาพเพื่อสกัดจานสีหลัก (Color Palette)"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {previewUrl && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div className="flex items-center gap-4">
                <img
                  src={previewUrl}
                  alt="ภาพต้นฉบับสำหรับสกัดสี"
                  className="h-20 w-20 rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                />
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    จำนวนสีที่ต้องการ ({colorCount} สี)
                  </label>
                  <input
                    type="range"
                    min={3}
                    max={10}
                    value={colorCount}
                    onChange={(e) => setColorCount(Number(e.target.value))}
                    className="w-48 accent-teal-600"
                  />
                </div>
              </div>
              {palette.length > 0 && (
                <CopyButton
                  text={palette.map((c) => c.hex).join(', ')}
                  label="คัดลอก HEX ทั้งหมด"
                />
              )}
            </div>

            {palette.length > 0 && (
              <>
                <div className="flex h-12 w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                  {palette.map((swatch) => (
                    <div
                      key={swatch.hex}
                      style={{ backgroundColor: swatch.hex, flex: Math.max(1, swatch.percent) }}
                      title={`${swatch.hex} (${swatch.percent}%)`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {palette.map((swatch, idx) => (
                    <div
                      key={swatch.hex}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <div className="min-w-0">
                          <p className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                            {swatch.hex}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            rgb({swatch.r}, {swatch.g}, {swatch.b}) · ~{swatch.percent}%
                          </p>
                        </div>
                      </div>
                      <CopyButton text={swatch.hex} label={`#${idx + 1}`} />
                    </div>
                  ))}
                </div>

                <ResultBox title="โค้ด CSS Variables" copyText={cssVariables}>
                  <pre className="font-mono text-xs text-slate-800 dark:text-slate-200 overflow-x-auto">
                    {cssVariables}
                  </pre>
                </ResultBox>
              </>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
