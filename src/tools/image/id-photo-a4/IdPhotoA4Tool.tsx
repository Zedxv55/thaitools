import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile } from '../../../utils/fileUtils';
import { computeIdPhotoGridLayout } from '../../../utils/imageDocUtils';

const ID_SIZES = [
  { id: '1in', label: '1 นิ้ว (2.5 × 3.25 ซม.) · สมัครเรียน/ราชการ', wPx: 295, hPx: 384, defaultCount: 12 },
  { id: '1.5in', label: '1.5 นิ้ว (3.0 × 4.0 ซม.) · ใบขับขี่/ทั่วไป', wPx: 354, hPx: 472, defaultCount: 8 },
  { id: '2in', label: '2 นิ้ว (4.0 × 5.2 ซม.) · พาสปอร์ต/สมัครงาน', wPx: 472, hPx: 614, defaultCount: 6 },
] as const;

const A4_WIDTH = 2480; // 300 DPI
const A4_HEIGHT = 3508;

export default function IdPhotoA4Tool() {
  const tool = getToolBySlug('id-photo-a4')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sizeId, setSizeId] = useState<(typeof ID_SIZES)[number]['id']>('1in');
  const [count, setCount] = useState<number>(12);
  const [showCutLines, setShowCutLines] = useState<boolean>(true);
  const [sheetBlob, setSheetBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const generateSheet = async (
    file: File,
    selectedSizeId: (typeof ID_SIZES)[number]['id'],
    photoCount: number,
    cutLines: boolean,
  ) => {
    setProcessing(true);
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;
      const spec = ID_SIZES.find((s) => s.id === selectedSizeId) ?? ID_SIZES[0];

      const canvas = document.createElement('canvas');
      canvas.width = A4_WIDTH;
      canvas.height = A4_HEIGHT;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, A4_WIDTH, A4_HEIGHT);

      const rects = computeIdPhotoGridLayout({
        paperWidth: A4_WIDTH,
        paperHeight: A4_HEIGHT,
        photoWidth: spec.wPx,
        photoHeight: spec.hPx,
        gap: 48,
        margin: 140,
        maxCount: Math.max(1, Math.min(24, photoCount)),
      });

      for (const rect of rects) {
        // Cover-crop portrait into target aspect ratio
        const targetRatio = rect.width / rect.height;
        const srcRatio = loaded.width / loaded.height;
        let sx = 0;
        let sy = 0;
        let sw = loaded.width;
        let sh = loaded.height;
        if (srcRatio > targetRatio) {
          sw = loaded.height * targetRatio;
          sx = (loaded.width - sw) / 2;
        } else {
          sh = loaded.width / targetRatio;
          sy = (loaded.height - sh) / 2;
        }
        ctx.drawImage(loaded.image, sx, sy, sw, sh, rect.x, rect.y, rect.width, rect.height);

        if (cutLines) {
          ctx.strokeStyle = '#CBD5E1';
          ctx.lineWidth = 2;
          ctx.strokeRect(rect.x, rect.y, rect.width, rect.height);
        }
      }

      const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.94);
      const url = URL.createObjectURL(jpgBlob);
      setSheetBlob(jpgBlob);
      setPreviewUrl(url);

      // Build A4 PDF dynamically for direct printing
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4 in pt
      const jpgBytes = new Uint8Array(await jpgBlob.arrayBuffer());
      const embedded = await pdfDoc.embedJpg(jpgBytes);
      page.drawImage(embedded, { x: 0, y: 0, width: 595.28, height: 841.89 });
      const pdfBytes = await pdfDoc.save();
      setPdfBlob(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถจัดหน้ารูปติดบัตรได้');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      setProcessing(false);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSourceFile(f);
    await generateSheet(f, sizeId, count, showCutLines);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFilesSelected}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <label htmlFor="id-size" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ขนาดรูปติดบัตรมาตรฐาน
            </label>
            <select
              id="id-size"
              value={sizeId}
              onChange={(e) => {
                const next = e.target.value as (typeof ID_SIZES)[number]['id'];
                const spec = ID_SIZES.find((s) => s.id === next)!;
                setSizeId(next);
                setCount(spec.defaultCount);
                if (sourceFile) void generateSheet(sourceFile, next, spec.defaultCount, showCutLines);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {ID_SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="id-count" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              จำนวนรูปบนกระดาษ A4 (1–24 รูป)
            </label>
            <input
              id="id-count"
              type="number"
              min={1}
              max={24}
              value={count}
              onChange={(e) => {
                const val = Number(e.target.value);
                setCount(val);
                if (sourceFile && val >= 1 && val <= 24) void generateSheet(sourceFile, sizeId, val, showCutLines);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-code tabular-nums text-slate-900 dark:text-slate-100"
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 py-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showCutLines}
                onChange={(e) => {
                  setShowCutLines(e.target.checked);
                  if (sourceFile) void generateSheet(sourceFile, sizeId, count, e.target.checked);
                }}
                className="h-4 w-4 accent-teal-600 rounded"
              />
              <span>แสดงเส้นขอบไกด์สำหรับตัดกระดาษ</span>
            </label>
          </div>
        </div>

        <ErrorBox message={error} />
        {processing && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังจัดหน้ารูปติดบัตรขนาด 300 DPI...</p>}

        {previewUrl && sheetBlob && (
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <img
                src={previewUrl}
                alt="ตัวอย่างหน้ากระดาษ A4 รูปติดบัตร"
                className="max-h-[460px] mx-auto rounded shadow-sm bg-white"
              />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <DownloadButton blob={sheetBlob} filename={`id-photo-${sizeId}-a4.jpg`} label="ดาวน์โหลดภาพ A4 (.JPG)" variant="secondary" />
              {pdfBlob && <DownloadButton blob={pdfBlob} filename={`id-photo-${sizeId}-a4.pdf`} label="ดาวน์โหลด A4 พร้อมพิมพ์ (.PDF)" />}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
