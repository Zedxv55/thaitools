import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile } from '../../../utils/fileUtils';
import { computeStitchLayout } from '../../../utils/imageDocUtils';

interface QueuedImage {
  id: string;
  file: File;
  width: number;
  height: number;
  thumbUrl: string;
}

export default function ImageStitchTool() {
  const tool = getToolBySlug('image-stitch')!;
  const [items, setItems] = useState<QueuedImage[]>([]);
  const [direction, setDirection] = useState<'vertical' | 'horizontal'>('vertical');
  const [matchDimension, setMatchDimension] = useState<boolean>(true);
  const [gap, setGap] = useState<number>(0);
  const [padding, setPadding] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>('#ffffff');
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/jpeg');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  useEffect(() => {
    return () => {
      items.forEach((it) => URL.revokeObjectURL(it.thumbUrl));
    };
  }, [items]);

  const handleAddFiles = async (files: File[]) => {
    setError(null);
    const loadedItems: QueuedImage[] = [];
    for (const file of files) {
      try {
        const loaded = await loadImageFromFile(file);
        loadedItems.push({
          id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          width: loaded.width,
          height: loaded.height,
          thumbUrl: loaded.objectUrl,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านภาพบางไฟล์ได้');
      }
    }
    if (loadedItems.length > 0) {
      setItems((prev) => [...prev, ...loadedItems]);
    }
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    const nextIdx = index + delta;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    setItems((prev) => {
      const copy = [...prev];
      const [removed] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, removed);
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((it) => it.id === id);
      if (target) URL.revokeObjectURL(target.thumbUrl);
      return prev.filter((it) => it.id !== id);
    });
  };

  const handleStitch = async () => {
    if (items.length < 2) {
      setError('กรุณาเพิ่มรูปภาพอย่างน้อย 2 รูปเพื่อนำมาต่อกัน');
      return;
    }
    setProcessing(true);
    setError(null);
    const urlsToRevoke: string[] = [];
    try {
      const layout = computeStitchLayout(
        items.map((it) => ({ width: it.width, height: it.height })),
        direction,
        matchDimension,
        gap,
        padding,
      );

      if (layout.canvasWidth > 16000 || layout.canvasHeight > 16000) {
        throw new Error('ขนาดภาพรวมใหญ่เกินขีดจำกัดเบราว์เซอร์ กรุณาลดจำนวนภาพหรือขนาดภาพ');
      }

      const canvas = document.createElement('canvas');
      canvas.width = layout.canvasWidth;
      canvas.height = layout.canvasHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < items.length; i++) {
        const loaded = await loadImageFromFile(items[i].file);
        urlsToRevoke.push(loaded.objectUrl);
        const rect = layout.placements[i];
        ctx.drawImage(loaded.image, rect.x, rect.y, rect.width, rect.height);
      }

      const blob = await canvasToBlob(canvas, format, format === 'image/jpeg' ? 0.92 : undefined);
      setResultBlob(blob);
      setPreviewUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถรวมภาพได้');
    } finally {
      urlsToRevoke.forEach((u) => URL.revokeObjectURL(u));
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          multiple
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="เลือกได้หลายรูป (JPG, PNG, WEBP)"
          onFilesSelected={(files) => void handleAddFiles(files)}
        />

        {items.length > 0 && (
          <div className="space-y-4">
            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.thumbUrl} alt={item.file.name} className="h-12 w-12 rounded object-cover shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {idx + 1}. {item.file.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {item.width} × {item.height} px
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, -1)}
                      disabled={idx === 0}
                      className="rounded border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs disabled:opacity-40"
                    >
                      ขึ้น
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 1)}
                      disabled={idx === items.length - 1}
                      className="rounded border border-slate-200 dark:border-slate-700 px-2 py-1 text-xs disabled:opacity-40"
                    >
                      ลง
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="rounded border border-red-200 text-red-600 px-2 py-1 text-xs hover:bg-red-50 dark:border-red-900/50 dark:hover:bg-red-950/30"
                    >
                      ลบ
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
              <div>
                <label htmlFor="st-dir" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ทิศทาง
                </label>
                <select
                  id="st-dir"
                  value={direction}
                  onChange={(e) => setDirection(e.target.value as 'vertical' | 'horizontal')}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm"
                >
                  <option value="vertical">แนวตั้ง (บนลงล่าง)</option>
                  <option value="horizontal">แนวนอน (ซ้ายไปขวา)</option>
                </select>
              </div>
              <div>
                <label htmlFor="st-gap" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ช่องว่าง (px)
                </label>
                <input
                  id="st-gap"
                  type="number"
                  min={0}
                  max={200}
                  value={gap}
                  onChange={(e) => setGap(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="st-pad" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ขอบนอก (px)
                </label>
                <input
                  id="st-pad"
                  type="number"
                  min={0}
                  max={200}
                  value={padding}
                  onChange={(e) => setPadding(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="st-bg" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  สีพื้นหลัง
                </label>
                <input
                  id="st-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1"
                />
              </div>
              <div>
                <label htmlFor="st-fmt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ไฟล์ผลลัพธ์
                </label>
                <select
                  id="st-fmt"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as 'image/png' | 'image/jpeg')}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-sm"
                >
                  <option value="image/jpeg">JPG</option>
                  <option value="image/png">PNG</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={matchDimension}
                  onChange={(e) => setMatchDimension(e.target.checked)}
                  className="rounded border-slate-300 accent-teal-600"
                />
                ปรับความกว้าง/สูงทุกรูปให้เท่ากันอัตโนมัติ
              </label>

              <button
                type="button"
                disabled={processing || items.length < 2}
                onClick={() => void handleStitch()}
                className="rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white"
              >
                {processing ? 'กำลังต่อภาพ...' : `ต่อภาพ ${items.length} รูป`}
              </button>
            </div>
          </div>
        )}

        <ErrorBox message={error} />

        {previewUrl && resultBlob && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <img src={previewUrl} alt="ภาพที่ต่อสำเร็จ" className="max-h-96 mx-auto rounded shadow-sm" />
            </div>
            <div className="flex justify-end">
              <DownloadButton
                blob={resultBlob}
                filename={`stitched-image.${format === 'image/png' ? 'png' : 'jpg'}`}
                label="ดาวน์โหลดภาพที่ต่อแล้ว"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
