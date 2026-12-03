import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { loadImageFromFile } from '../../../utils/fileUtils';
import { rgbToHex, rgbToHsl } from '../../../utils/mediaUtils';

interface PickedColor {
  hex: string;
  rgb: string;
  hsl: string;
  x: number;
  y: number;
}

export default function ImageColorPickerTool() {
  const tool = getToolBySlug('image-color-picker')!;
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [hoverColor, setHoverColor] = useState<PickedColor | null>(null);
  const [pickedColor, setPickedColor] = useState<PickedColor | null>(null);
  const [history, setHistory] = useState<PickedColor[]>([]);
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
      setLoadedImg(loaded.image);
      setPickedColor(null);
      setHoverColor(null);
      setHistory([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !loadedImg) return;
    canvas.width = loadedImg.naturalWidth;
    canvas.height = loadedImg.naturalHeight;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(loadedImg, 0, 0);
  }, [loadedImg]);

  const sampleAtClientPoint = (e: React.MouseEvent<HTMLCanvasElement>): PickedColor | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = Math.min(
      canvas.width - 1,
      Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)),
    );
    const py = Math.min(
      canvas.height - 1,
      Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)),
    );
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    const data = ctx.getImageData(px, py, 1, 1).data;
    const r = data[0];
    const g = data[1];
    const b = data[2];
    const hex = rgbToHex(r, g, b);
    const hslObj = rgbToHsl(r, g, b);
    return {
      hex,
      rgb: `rgb(${r}, ${g}, ${b})`,
      hsl: `hsl(${hslObj.h}, ${hslObj.s}%, ${hslObj.l}%)`,
      x: px,
      y: py,
    };
  };

  const active = pickedColor ?? hoverColor;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp,image/gif"
          allowedExtensionsLabel="PNG, JPG, WebP, GIF"
          title="อัปโหลดรูปภาพเพื่อจิ้มดูดรหัสสี"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
            <div className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-2 flex justify-center">
              <canvas
                ref={canvasRef}
                onMouseMove={(e) => setHoverColor(sampleAtClientPoint(e))}
                onClick={(e) => {
                  const sampled = sampleAtClientPoint(e);
                  if (!sampled) return;
                  setPickedColor(sampled);
                  setHistory((prev) => {
                    const filtered = prev.filter((item) => item.hex !== sampled.hex);
                    return [sampled, ...filtered].slice(0, 12);
                  });
                }}
                className="max-w-full max-h-[560px] w-auto h-auto cursor-crosshair rounded"
              />
            </div>

            <div className="space-y-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                {pickedColor ? 'สีที่เลือกไว้' : 'เลื่อนเมาส์หรือคลิกบนรูปเพื่อดูดสี'}
              </h3>

              {active ? (
                <div className="space-y-3">
                  <div
                    className="h-20 w-full rounded-xl border border-slate-300 dark:border-slate-700"
                    style={{ backgroundColor: active.hex }}
                  />
                  <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    พิกัดพิกเซล: ({active.x}, {active.y})
                  </p>
                  {[
                    { label: 'HEX', val: active.hex },
                    { label: 'RGB', val: active.rgb },
                    { label: 'HSL', val: active.hsl },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <span className="block text-[11px] text-slate-500">{row.label}</span>
                        <span className="font-mono text-xs sm:text-sm text-slate-900 dark:text-slate-100 truncate">
                          {row.val}
                        </span>
                      </div>
                      <CopyButton text={row.val} />
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  คลิกที่จุดใดก็ได้บนรูปภาพเพื่อบันทึกค่าสี HEX, RGB และ HSL
                </p>
              )}

              {history.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
                    สีที่เพิ่งดูดล่าสุด ({history.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {history.map((item) => (
                      <button
                        key={item.hex}
                        type="button"
                        title={item.hex}
                        onClick={() => setPickedColor(item)}
                        className="h-8 w-8 rounded-lg border border-slate-300 dark:border-slate-600 transition-transform hover:scale-105"
                        style={{ backgroundColor: item.hex }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
