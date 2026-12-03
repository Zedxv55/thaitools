import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, formatBytes, loadImageFromFile } from '../../../utils/fileUtils';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

type PageSizeOption = 'a4' | 'fit';
type MarginOption = 0 | 20 | 40;

export default function ImagesToPdfTool() {
  const tool = getToolBySlug('images-to-pdf')!;
  const [images, setImages] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [margin, setMargin] = useState<MarginOption>(20);
  const [building, setBuilding] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      images.forEach((img) => URL.revokeObjectURL(img.previewUrl));
    };
  }, [images]);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setPdfBlob(null);
    const added: ImageItem[] = [];
    try {
      for (const file of files) {
        const loaded = await loadImageFromFile(file);
        added.push({
          id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
          file,
          previewUrl: loaded.objectUrl,
          width: loaded.width,
          height: loaded.height,
        });
      }
      setImages((prev) => [...prev, ...added].slice(0, 30));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านไฟล์ภาพได้');
    }
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length) return;
    setPdfBlob(null);
    setImages((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const removeImage = (idx: number) => {
    setPdfBlob(null);
    setImages((prev) => {
      const target = prev[idx];
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const imageFileToPngOrJpgBytes = async (
    file: File,
  ): Promise<{ bytes: Uint8Array; kind: 'jpg' | 'png' }> => {
    if (file.type === 'image/jpeg') {
      return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'jpg' };
    }
    if (file.type === 'image/png') {
      return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'png' };
    }
    // Convert WEBP / GIF / BMP to PNG via Canvas
    const loaded = await loadImageFromFile(file);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('ไม่สามารถแปลงภาพผ่าน Canvas ได้');
      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, 'image/png');
      return { bytes: new Uint8Array(await blob.arrayBuffer()), kind: 'png' };
    } finally {
      URL.revokeObjectURL(loaded.objectUrl);
    }
  };

  const handleGeneratePdf = async () => {
    if (images.length === 0) {
      setError('กรุณาเพิ่มรูปภาพอย่างน้อย 1 รูป');
      return;
    }
    setBuilding(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const doc = await PDFDocument.create();

      // A4 points: 595.28 x 841.89
      const A4_SHORT = 595.28;
      const A4_LONG = 841.89;

      for (const item of images) {
        const prepared = await imageFileToPngOrJpgBytes(item.file);
        const embedded =
          prepared.kind === 'jpg'
            ? await doc.embedJpg(prepared.bytes)
            : await doc.embedPng(prepared.bytes);

        const imgW = embedded.width;
        const imgH = embedded.height;

        if (pageSize === 'fit') {
          const pageW = imgW + margin * 2;
          const pageH = imgH + margin * 2;
          const page = doc.addPage([pageW, pageH]);
          page.drawImage(embedded, {
            x: margin,
            y: margin,
            width: imgW,
            height: imgH,
          });
        } else {
          const isLandscape = imgW > imgH;
          const pageW = isLandscape ? A4_LONG : A4_SHORT;
          const pageH = isLandscape ? A4_SHORT : A4_LONG;
          const page = doc.addPage([pageW, pageH]);

          const availW = Math.max(10, pageW - margin * 2);
          const availH = Math.max(10, pageH - margin * 2);
          const scale = Math.min(availW / imgW, availH / imgH);
          const drawW = imgW * scale;
          const drawH = imgH * scale;
          const x = (pageW - drawW) / 2;
          const y = (pageH - drawH) / 2;

          page.drawImage(embedded, { x, y, width: drawW, height: drawH });
        }
      }

      const outBytes = await doc.save();
      setPdfBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างไฟล์ PDF ได้');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          multiple
          maxFiles={30}
          allowedExtensionsLabel="JPG, PNG, WEBP"
          title="ลากรูปภาพหลายรูปมาวางที่นี่ หรือคลิกเพื่อเลือก"
          onFilesSelected={handleFilesSelected}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <label htmlFor="pdf-page-size" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ขนาดหน้ากระดาษ
            </label>
            <select
              id="pdf-page-size"
              value={pageSize}
              onChange={(e) => {
                setPageSize(e.target.value as PageSizeOption);
                setPdfBlob(null);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="a4">A4 มาตรฐาน (แนวตั้ง/แนวนอนอัตโนมัติ)</option>
              <option value="fit">พอดีกับขนาดภาพต้นฉบับ</option>
            </select>
          </div>

          <div>
            <label htmlFor="pdf-margin" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ระยะขอบกระดาษ (Margin)
            </label>
            <select
              id="pdf-margin"
              value={margin}
              onChange={(e) => {
                setMargin(Number(e.target.value) as MarginOption);
                setPdfBlob(null);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value={0}>ไม่มีขอบ (0 pt)</option>
              <option value={20}>ขอบเล็ก (20 pt)</option>
              <option value={40}>ขอบปานกลาง (40 pt)</option>
            </select>
          </div>
        </div>

        <ErrorBox message={error} />

        {images.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              ลำดับรูปภาพ ({images.length} หน้า)
            </p>

            <ul className="space-y-2.5">
              {images.map((item, idx) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-bold text-slate-500 tabular-nums w-5">{idx + 1}.</span>
                    <img
                      src={item.previewUrl}
                      alt={item.file.name}
                      className="h-12 w-12 shrink-0 rounded object-cover bg-slate-100"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.width}×{item.height} px · {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveImage(idx, idx - 1)}
                      aria-label={`เลื่อนภาพ ${item.file.name} ขึ้น`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => moveImage(idx, idx + 1)}
                      aria-label={`เลื่อนภาพ ${item.file.name} ลง`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      aria-label={`ลบภาพ ${item.file.name}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={building}
                onClick={() => void handleGeneratePdf()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                {building ? 'กำลังสร้างไฟล์ PDF...' : 'สร้างไฟล์ PDF'}
              </button>

              {pdfBlob && (
                <DownloadButton
                  blob={pdfBlob}
                  filename="images-combined.pdf"
                  label={`ดาวน์โหลด PDF (${formatBytes(pdfBlob.size)})`}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
