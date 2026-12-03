import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes, loadImageFromFile } from '../../../utils/fileUtils';

interface FrameItem {
  id: string;
  file: File;
  url: string;
  width: number;
  height: number;
  image: HTMLImageElement;
}

export default function ImagesToGifTool() {
  const tool = getToolBySlug('images-to-gif')!;
  const [frames, setFrames] = useState<FrameItem[]>([]);
  const [targetWidth, setTargetWidth] = useState<number>(480);
  const [delayMs, setDelayMs] = useState<number>(400);
  const [repeatLoop, setRepeatLoop] = useState<boolean>(true);
  const [bgFill, setBgFill] = useState<string>('#ffffff');
  const [gifBlob, setGifBlob] = useState<Blob | null>(null);
  const [gifUrl, setGifUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      frames.forEach((f) => URL.revokeObjectURL(f.url));
      if (gifUrl) URL.revokeObjectURL(gifUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFiles = async (files: File[]) => {
    setError(null);
    try {
      const added: FrameItem[] = [];
      for (const file of files) {
        const loaded = await loadImageFromFile(file);
        added.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          file,
          url: loaded.objectUrl,
          width: loaded.width,
          height: loaded.height,
          image: loaded.image,
        });
      }
      setFrames((prev) => [...prev, ...added].slice(0, 30));
      setGifBlob(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดภาพบางไฟล์ได้');
    }
  };

  const moveFrame = (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= frames.length) return;
    setFrames((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(index, 1);
      copy.splice(target, 0, item);
      return copy;
    });
  };

  const removeFrame = (index: number) => {
    setFrames((prev) => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const createGif = async () => {
    if (frames.length < 2) {
      setError('กรุณาเพิ่มรูปภาพอย่างน้อย 2 ภาพเพื่อสร้างไฟล์ GIF เคลื่อนไหว');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const { GIFEncoder, quantize, applyPalette } = await import('gifenc');
      const first = frames[0];
      const aspect = first.height / first.width;
      const outW = Math.min(1000, Math.max(120, Math.round(targetWidth)));
      const outH = Math.max(80, Math.round(outW * aspect));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      const encoder = GIFEncoder();

      for (let i = 0; i < frames.length; i++) {
        const img = frames[i].image;
        ctx.fillStyle = bgFill;
        ctx.fillRect(0, 0, outW, outH);

        const scale = Math.min(outW / img.naturalWidth, outH / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (outW - dw) / 2;
        const dy = (outH - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);

        const { data } = ctx.getImageData(0, 0, outW, outH);
        const palette = quantize(data, 256);
        const index = applyPalette(data, palette);
        encoder.writeFrame(index, outW, outH, {
          palette,
          delay: delayMs,
          repeat: repeatLoop ? 0 : -1,
        });
      }

      encoder.finish();
      const bytes = encoder.bytes();
      const blob = new Blob([new Uint8Array(bytes)], { type: 'image/gif' });
      const url = URL.createObjectURL(blob);
      setGifBlob(blob);
      setGifUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างไฟล์ GIF ได้');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          multiple
          maxFiles={30}
          allowedExtensionsLabel="PNG, JPG, WebP (สูงสุด 30 เฟรม)"
          title="เลือกรูปภาพหลายรูปเพื่อนำมาเรียงเป็นไฟล์ GIF เคลื่อนไหว"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={error} />

        {frames.length > 0 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความกว้าง GIF ({targetWidth} px)
                </label>
                <select
                  value={targetWidth}
                  onChange={(e) => setTargetWidth(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value={320}>320 px (ไฟล์เล็กมาก)</option>
                  <option value={480}>480 px (แนะนำ)</option>
                  <option value={640}>640 px (คมชัด)</option>
                  <option value={800}>800 px (HD)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความเร็วต่อเฟรม ({delayMs} ms)
                </label>
                <input
                  type="range"
                  min={80}
                  max={2000}
                  step={40}
                  value={delayMs}
                  onChange={(e) => setDelayMs(Number(e.target.value))}
                  className="w-full accent-teal-600 mt-2"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  สีพื้นหลังขอบว่าง
                </label>
                <input
                  type="color"
                  value={bgFill}
                  onChange={(e) => setBgFill(e.target.value)}
                  className="h-9 w-full rounded border border-slate-200 dark:border-slate-700 cursor-pointer"
                />
              </div>

              <div className="flex items-end justify-between gap-2">
                <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 pb-2">
                  <input
                    type="checkbox"
                    checked={repeatLoop}
                    onChange={(e) => setRepeatLoop(e.target.checked)}
                    className="accent-teal-600"
                  />
                  <span>เล่นวนซ้ำไม่รู้จบ</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {frames.map((frame, idx) => (
                <div
                  key={frame.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 space-y-2"
                >
                  <img
                    src={frame.url}
                    alt={`เฟรมที่ ${idx + 1}`}
                    className="h-24 w-full object-cover rounded-lg bg-slate-100"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-semibold">#{idx + 1}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="เลื่อนขึ้น"
                        disabled={idx === 0}
                        onClick={() => moveFrame(idx, -1)}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="เลื่อนลง"
                        disabled={idx === frames.length - 1}
                        onClick={() => moveFrame(idx, 1)}
                        className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label="ลบเฟรม"
                        onClick={() => removeFrame(idx)}
                        className="p-1 rounded text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={processing || frames.length < 2}
                onClick={createGif}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 text-white px-5 py-2.5 text-sm font-semibold transition-colors"
              >
                {processing ? 'กำลังสร้างไฟล์ GIF...' : `สร้างภาพ GIF (${frames.length} เฟรม)`}
              </button>
              <button
                type="button"
                onClick={() => {
                  frames.forEach((f) => URL.revokeObjectURL(f.url));
                  setFrames([]);
                  setGifBlob(null);
                  setGifUrl(null);
                }}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300"
              >
                ล้างเฟรมทั้งหมด
              </button>
            </div>

            {gifUrl && gifBlob && (
              <div className="flex flex-col items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5">
                <img src={gifUrl} alt="ภาพ GIF เคลื่อนไหวผลลัพธ์" className="max-h-[420px] rounded shadow" />
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-slate-500">ขนาดไฟล์: {formatBytes(gifBlob.size)}</span>
                  <DownloadButton blob={gifBlob} filename="animated-thaitools.gif" label="ดาวน์โหลดไฟล์ GIF" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
