import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';
import { computeCoverCropRect, SOCIAL_IMAGE_PRESETS } from '../../../utils/mediaUtils';

export default function SocialMediaImageCropTool() {
  const tool = getToolBySlug('social-media-image-crop')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [presetId, setPresetId] = useState<string>(SOCIAL_IMAGE_PRESETS[2].id);
  const [offsetX, setOffsetX] = useState<number>(0);
  const [offsetY, setOffsetY] = useState<number>(0);
  const [format, setFormat] = useState<'image/jpeg' | 'image/png'>('image/jpeg');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedPreset =
    SOCIAL_IMAGE_PRESETS.find((p) => p.id === presetId) ?? SOCIAL_IMAGE_PRESETS[0];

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
      setOffsetX(0);
      setOffsetY(0);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg) return;
    let active = true;
    const { width, height } = selectedPreset;
    const rect = computeCoverCropRect(
      loadedImg.naturalWidth,
      loadedImg.naturalHeight,
      width,
      height,
      offsetX / 100,
      offsetY / 100,
    );

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(
      loadedImg,
      rect.sx,
      rect.sy,
      rect.sw,
      rect.sh,
      0,
      0,
      width,
      height,
    );

    canvasToBlob(canvas, format, format === 'image/jpeg' ? 0.94 : undefined)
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
        if (active) setError('ไม่สามารถครอปภาพตามขนาดที่เลือกได้');
      });

    return () => {
      active = false;
    };
  }, [loadedImg, selectedPreset, offsetX, offsetY, format]);

  const ext = format === 'image/png' ? 'png' : 'jpg';
  const outName = sourceFile
    ? `${stripFileExtension(sourceFile.name)}-${selectedPreset.id}.${ext}`
    : `${selectedPreset.id}.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดภาพเพื่อครอปขนาดพอดี Facebook, LINE Rich Menu, IG, YouTube"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {SOCIAL_IMAGE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setPresetId(preset.id)}
              className={`rounded-xl border p-3 text-left transition-colors ${
                preset.id === selectedPreset.id
                  ? 'border-teal-600 bg-teal-50/70 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500/60'
              }`}
            >
              <div className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {preset.platform}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
                {preset.label}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{preset.note}</p>
            </button>
          ))}
        </div>

        {loadedImg && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  เลื่อนกรอบแนวนอน ({offsetX}%)
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={offsetX}
                  onChange={(e) => setOffsetX(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  เลื่อนกรอบแนวตั้ง ({offsetY}%)
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={offsetY}
                  onChange={(e) => setOffsetY(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>
              <div className="flex items-end gap-2">
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'image/jpeg' | 'image/png')}
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="image/jpeg">JPEG (.jpg)</option>
                  <option value="image/png">PNG (.png)</option>
                </select>
                <DownloadButton blob={resultBlob} filename={outName} label="ดาวน์โหลด" />
              </div>
            </div>

            {previewUrl && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4 flex flex-col items-center gap-2">
                <span className="text-xs text-slate-500">
                  ขนาดผลลัพธ์จริง: {selectedPreset.width} × {selectedPreset.height} px
                </span>
                <img
                  src={previewUrl}
                  alt={selectedPreset.label}
                  className="max-h-[460px] max-w-full object-contain rounded shadow"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
