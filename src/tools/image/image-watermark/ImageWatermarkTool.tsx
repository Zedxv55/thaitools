import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

type WatermarkPosition = 'center' | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left' | 'tile';

export default function ImageWatermarkTool() {
  const tool = getToolBySlug('image-watermark')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [mode, setMode] = useState<'text' | 'logo'>('text');
  const [text, setText] = useState<string>('© ThaiTools');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [position, setPosition] = useState<WatermarkPosition>('bottom-right');
  const [opacity, setOpacity] = useState<number>(45);
  const [scalePercent, setScalePercent] = useState<number>(18);
  const [angle, setAngle] = useState<number>(-25);
  const [color, setColor] = useState<string>('#ffffff');
  const [outputFormat, setOutputFormat] = useState<'image/png' | 'image/jpeg'>('image/jpeg');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const applyWatermark = async (file = sourceFile) => {
    if (!file) return;
    if (mode === 'text' && !text.trim()) {
      setError('กรุณากรอกข้อความลายน้ำ');
      return;
    }
    if (mode === 'logo' && !logoFile) {
      setError('กรุณาอัปโหลดไฟล์โลโก้ลายน้ำ (แนะนำ PNG พื้นหลังโปร่งใส)');
      return;
    }

    setProcessing(true);
    setError(null);
    let srcUrl = '';
    let logoUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      srcUrl = loaded.objectUrl;
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      ctx.drawImage(loaded.image, 0, 0);

      let logoImg: HTMLImageElement | null = null;
      if (mode === 'logo' && logoFile) {
        const loadedLogo = await loadImageFromFile(logoFile);
        logoUrl = loadedLogo.objectUrl;
        logoImg = loadedLogo.image;
      }

      const margin = Math.max(16, Math.round(Math.min(loaded.width, loaded.height) * 0.04));
      const fontSize = Math.max(14, Math.round((Math.min(loaded.width, loaded.height) * scalePercent) / 100));
      const rad = (angle * Math.PI) / 180;
      ctx.globalAlpha = Math.max(0.05, Math.min(1, opacity / 100));

      const drawSingle = (cx: number, cy: number, rotate: boolean) => {
        ctx.save();
        ctx.translate(cx, cy);
        if (rotate) ctx.rotate(rad);
        if (mode === 'text') {
          ctx.font = `700 ${fontSize}px "Noto Sans Thai", sans-serif`;
          ctx.fillStyle = color;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(0,0,0,0.35)';
          ctx.shadowBlur = Math.max(2, Math.round(fontSize * 0.12));
          ctx.fillText(text.trim(), 0, 0);
        } else if (logoImg) {
          const targetW = Math.max(24, Math.round((loaded.width * scalePercent) / 100));
          const targetH = Math.max(24, Math.round((logoImg.naturalHeight / Math.max(1, logoImg.naturalWidth)) * targetW));
          ctx.drawImage(logoImg, -targetW / 2, -targetH / 2, targetW, targetH);
        }
        ctx.restore();
      };

      if (position === 'tile') {
        const stepX = Math.max(120, Math.round(loaded.width / 3));
        const stepY = Math.max(100, Math.round(loaded.height / 3));
        for (let y = stepY / 2; y < loaded.height; y += stepY) {
          for (let x = stepX / 2; x < loaded.width; x += stepX) {
            drawSingle(x, y, true);
          }
        }
      } else {
        let itemW = fontSize * Math.max(2, text.trim().length * 0.55);
        let itemH = fontSize;
        if (mode === 'logo' && logoImg) {
          itemW = Math.max(24, Math.round((loaded.width * scalePercent) / 100));
          itemH = Math.max(24, Math.round((logoImg.naturalHeight / Math.max(1, logoImg.naturalWidth)) * itemW));
        }
        let cx = loaded.width / 2;
        let cy = loaded.height / 2;
        if (position === 'top-left') {
          cx = margin + itemW / 2;
          cy = margin + itemH / 2;
        } else if (position === 'top-right') {
          cx = loaded.width - margin - itemW / 2;
          cy = margin + itemH / 2;
        } else if (position === 'bottom-left') {
          cx = margin + itemW / 2;
          cy = loaded.height - margin - itemH / 2;
        } else if (position === 'bottom-right') {
          cx = loaded.width - margin - itemW / 2;
          cy = loaded.height - margin - itemH / 2;
        }
        drawSingle(cx, cy, position === 'center');
      }

      const blob = await canvasToBlob(canvas, outputFormat, outputFormat === 'image/jpeg' ? 0.92 : undefined);
      setResultBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถใส่ลายน้ำลงบนภาพได้');
    } finally {
      if (srcUrl) URL.revokeObjectURL(srcUrl);
      if (logoUrl) URL.revokeObjectURL(logoUrl);
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={(files) => {
            const f = files[0];
            if (f) {
              setSourceFile(f);
              void applyWatermark(f);
            }
          }}
        />

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('text')}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${mode === 'text' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              ลายน้ำข้อความ
            </button>
            <button
              type="button"
              onClick={() => setMode('logo')}
              className={`rounded-lg px-3.5 py-2 text-sm font-medium ${mode === 'logo' ? 'bg-teal-600 text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'}`}
            >
              ลายน้ำโลโก้ / รูปภาพ
            </button>
          </div>

          {mode === 'text' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="wm-text" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ข้อความลายน้ำ
                </label>
                <input
                  id="wm-text"
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="wm-color" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  สีข้อความ
                </label>
                <input
                  id="wm-color"
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1 cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="wm-logo" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                อัปโหลดรูปโลโก้ (แนะนำ PNG พื้นหลังโปร่งใส)
              </label>
              <input
                id="wm-logo"
                type="file"
                accept="image/png,image/webp,image/jpeg"
                onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-50 file:px-3 file:py-2 file:text-xs file:font-medium file:text-teal-700 hover:file:bg-teal-100"
              />
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label htmlFor="wm-pos" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                ตำแหน่ง
              </label>
              <select
                id="wm-pos"
                value={position}
                onChange={(e) => setPosition(e.target.value as WatermarkPosition)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="bottom-right">มุมขวาล่าง</option>
                <option value="bottom-left">มุมซ้ายล่าง</option>
                <option value="top-right">มุมขวาบน</option>
                <option value="top-left">มุมซ้ายบน</option>
                <option value="center">กึ่งกลางภาพ</option>
                <option value="tile">ปูพรมซ้ำทั้งภาพ</option>
              </select>
            </div>
            <div>
              <label htmlFor="wm-opacity" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                ความทึบ ({opacity}%)
              </label>
              <input id="wm-opacity" type="range" min={10} max={100} value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
            <div>
              <label htmlFor="wm-scale" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                ขนาด ({scalePercent}%)
              </label>
              <input id="wm-scale" type="range" min={5} max={45} value={scalePercent} onChange={(e) => setScalePercent(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
            <div>
              <label htmlFor="wm-angle" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                มุมเอียง ({angle}°)
              </label>
              <input id="wm-angle" type="range" min={-60} max={60} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-teal-600" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <select
              aria-label="รูปแบบไฟล์ผลลัพธ์"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value as 'image/png' | 'image/jpeg')}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="image/jpeg">JPG (ไฟล์เล็ก)</option>
              <option value="image/png">PNG (คมชัด)</option>
            </select>

            {sourceFile && (
              <button
                type="button"
                disabled={processing}
                onClick={() => void applyWatermark(sourceFile)}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-4 py-2 text-sm font-medium text-white"
              >
                {processing ? 'กำลังประมวลผล...' : 'อัปเดตลายน้ำ'}
              </button>
            )}
          </div>
        </div>

        <ErrorBox message={error} />

        {previewUrl && resultBlob && sourceFile && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <img src={previewUrl} alt="ตัวอย่างภาพใส่ลายน้ำ" className="max-h-96 mx-auto rounded shadow-sm" />
            </div>
            <div className="flex justify-end">
              <DownloadButton
                blob={resultBlob}
                filename={`${stripFileExtension(sourceFile.name)}-watermarked.${outputFormat === 'image/png' ? 'png' : 'jpg'}`}
                label="ดาวน์โหลดภาพที่มีลายน้ำ"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
