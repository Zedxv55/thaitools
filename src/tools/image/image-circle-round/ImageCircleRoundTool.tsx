import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

export default function ImageCircleRoundTool() {
  const tool = getToolBySlug('image-circle-round')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [shape, setShape] = useState<'circle' | 'rounded'>('circle');
  const [radiusPercent, setRadiusPercent] = useState<number>(18);
  const [borderWidth, setBorderWidth] = useState<number>(0);
  const [borderColor, setBorderColor] = useState<string>('#ffffff');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const srcUrlRef = { current: '' };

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
      srcUrlRef.current = loaded.objectUrl;
      setSourceFile(file);
      setLoadedImg(loaded.image);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg) return;
    let active = true;

    const w = loadedImg.naturalWidth;
    const h = loadedImg.naturalHeight;
    const size = shape === 'circle' ? Math.min(w, h) : w;
    const outW = shape === 'circle' ? size : w;
    const outH = shape === 'circle' ? size : h;

    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, outW, outH);

    const sx = shape === 'circle' ? Math.floor((w - size) / 2) : 0;
    const sy = shape === 'circle' ? Math.floor((h - size) / 2) : 0;

    ctx.save();
    ctx.beginPath();
    if (shape === 'circle') {
      ctx.arc(outW / 2, outH / 2, outW / 2 - borderWidth / 2, 0, Math.PI * 2);
    } else {
      const r = Math.min(outW, outH) * (radiusPercent / 100);
      ctx.roundRect(borderWidth / 2, borderWidth / 2, outW - borderWidth, outH - borderWidth, r);
    }
    ctx.closePath();
    ctx.clip();

    if (shape === 'circle') {
      ctx.drawImage(loadedImg, sx, sy, size, size, 0, 0, outW, outH);
    } else {
      ctx.drawImage(loadedImg, 0, 0, outW, outH);
    }
    ctx.restore();

    if (borderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.beginPath();
      if (shape === 'circle') {
        ctx.arc(outW / 2, outH / 2, outW / 2 - borderWidth / 2, 0, Math.PI * 2);
      } else {
        const r = Math.min(outW, outH) * (radiusPercent / 100);
        ctx.roundRect(borderWidth / 2, borderWidth / 2, outW - borderWidth, outH - borderWidth, r);
      }
      ctx.stroke();
      ctx.restore();
    }

    canvasToBlob(canvas, 'image/png')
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
        if (active) setError('ไม่สามารถสร้างไฟล์ PNG โปร่งใสได้');
      });

    return () => {
      active = false;
    };
  }, [loadedImg, shape, radiusPercent, borderWidth, borderColor]);

  const outName = sourceFile ? `${stripFileExtension(sourceFile.name)}-${shape}.png` : `${shape}.png`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดรูปโปรไฟล์หรือรูปสินค้าเพื่อตัดเป็นวงกลม / ขอบโค้ง"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  รูปทรง
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setShape('circle')}
                    className={`rounded-lg py-2 text-xs font-medium ${
                      shape === 'circle'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    วงกลม (Avatar)
                  </button>
                  <button
                    type="button"
                    onClick={() => setShape('rounded')}
                    className={`rounded-lg py-2 text-xs font-medium ${
                      shape === 'rounded'
                        ? 'bg-teal-600 text-white'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    สี่เหลี่ยมมุมมน
                  </button>
                </div>
              </div>

              <div>
                {shape === 'rounded' ? (
                  <>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                      ความโค้งมุม ({radiusPercent}%)
                    </label>
                    <input
                      type="range"
                      min={2}
                      max={45}
                      value={radiusPercent}
                      onChange={(e) => setRadiusPercent(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-5">
                    ตัดจัตุรัสตรงกลางอัตโนมัติพร้อมพื้นหลังโปร่งใส (PNG)
                  </p>
                )}
              </div>

              <div className="flex items-end gap-3">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    ความหนาขอบ ({borderWidth} px)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={borderWidth}
                    onChange={(e) => setBorderWidth(Number(e.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
                <input
                  type="color"
                  aria-label="สีขอบ"
                  value={borderColor}
                  onChange={(e) => setBorderColor(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-200 dark:border-slate-700 bg-transparent cursor-pointer"
                />
              </div>
            </div>

            {previewUrl && (
              <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[repeating-conic-gradient(#e2e8f0_0%_25%,#ffffff_0%_50%)] dark:bg-[repeating-conic-gradient(#1e293b_0%_25%,#0f172a_0%_50%)] [background-size:20px_20px] p-6">
                <img
                  src={previewUrl}
                  alt="ตัวอย่างภาพวงกลมหรือขอบโค้ง"
                  className="max-h-[380px] max-w-full object-contain"
                />
                <DownloadButton
                  blob={resultBlob}
                  filename={outName}
                  label="ดาวน์โหลด PNG พื้นหลังโปร่งใส"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
