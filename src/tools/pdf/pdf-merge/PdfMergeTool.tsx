import { useState } from 'react';
import { ArrowDown, ArrowUp, GripVertical, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { formatBytes } from '../../../utils/fileUtils';
import { getPdfInfoAndThumbnails } from '../../../utils/pdfUtils';

interface PdfItem {
  id: string;
  file: File;
  bytes: Uint8Array;
  numPages: number;
  thumbUrl: string | null;
}

export default function PdfMergeTool() {
  const tool = getToolBySlug('pdf-merge')!;
  const [items, setItems] = useState<PdfItem[]>([]);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [merging, setMerging] = useState(false);
  const [mergedBlob, setMergedBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setLoadingFiles(true);
    setError(null);
    setMergedBlob(null);
    const added: PdfItem[] = [];

    try {
      for (const file of files) {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        try {
          const info = await getPdfInfoAndThumbnails(bytes, { maxPages: 1, scale: 0.25 });
          added.push({
            id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2, 7)}`,
            file,
            bytes,
            numPages: info.numPages,
            thumbUrl: info.thumbnails[0]?.dataUrl ?? null,
          });
        } catch {
          throw new Error(`ไม่สามารถเปิดไฟล์ PDF "${file.name}" ได้ ไฟล์อาจเสียหายหรือมีการป้องกันด้วยรหัสผ่าน`);
        }
      }
      setItems((prev) => [...prev, ...added].slice(0, 20));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการอ่านไฟล์ PDF');
    } finally {
      setLoadingFiles(false);
    }
  };

  const moveItem = (from: number, to: number) => {
    if (to < 0 || to >= items.length || from === to) return;
    setMergedBlob(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const removeItem = (idx: number) => {
    setMergedBlob(null);
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError('กรุณาเพิ่มไฟล์ PDF อย่างน้อย 2 ไฟล์เพื่อรวมเอกสาร');
      return;
    }
    setMerging(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const mergedPdf = await PDFDocument.create();

      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.bytes, { ignoreEncryption: false });
        const copiedPages = await mergedPdf.copyPages(srcDoc, srcDoc.getPageIndices());
        copiedPages.forEach((p) => mergedPdf.addPage(p));
      }

      const outBytes = await mergedPdf.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      setMergedBlob(blob);
    } catch (err) {
      setError(
        err instanceof Error && err.message.toLowerCase().includes('encrypt')
          ? 'พบไฟล์ PDF ที่มีการเข้ารหัสป้องกัน ไม่สามารถรวมได้'
          : 'ไม่สามารถรวมไฟล์ PDF ได้ กรุณาตรวจสอบไฟล์ต้นฉบับอีกครั้ง',
      );
    } finally {
      setMerging(false);
    }
  };

  const totalPages = items.reduce((s, item) => s + item.numPages, 0);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="application/pdf,.pdf"
          multiple
          maxFiles={20}
          maxSizeBytes={30 * 1024 * 1024}
          allowedExtensionsLabel="PDF"
          title="ลากไฟล์ PDF หลายไฟล์มาวางที่นี่ หรือคลิกเพื่อเลือก"
          onFilesSelected={handleFilesSelected}
        />

        {loadingFiles && (
          <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังอ่านข้อมูลหน้า PDF...</p>
        )}

        <ErrorBox message={error} />

        {items.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600 dark:text-slate-300">
              <span>
                รายการไฟล์ ({items.length} ไฟล์ · รวม {totalPages} หน้า) — ลากเพื่อจัดลำดับ
              </span>
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setMergedBlob(null);
                }}
                className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
              >
                ล้างรายการทั้งหมด
              </button>
            </div>

            <ul className="space-y-2.5">
              {items.map((item, idx) => (
                <li
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null) moveItem(dragIndex, idx);
                    setDragIndex(null);
                  }}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 cursor-grab active:cursor-grabbing"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GripVertical className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="text-xs font-bold text-slate-500 tabular-nums w-5">{idx + 1}.</span>
                    {item.thumbUrl ? (
                      <img
                        src={item.thumbUrl}
                        alt={`หน้าแรกของ ${item.file.name}`}
                        className="h-14 w-11 shrink-0 rounded border border-slate-200 dark:border-slate-700 object-cover bg-white"
                      />
                    ) : (
                      <div className="h-14 w-11 shrink-0 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.file.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                        {item.numPages} หน้า · {formatBytes(item.file.size)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, idx - 1)}
                      aria-label={`เลื่อน ${item.file.name} ขึ้น`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35"
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, idx + 1)}
                      aria-label={`เลื่อน ${item.file.name} ลง`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 disabled:opacity-35"
                    >
                      <ArrowDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      aria-label={`ลบ ${item.file.name}`}
                      className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-500 hover:text-rose-600 hover:border-rose-300"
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
                disabled={merging || items.length < 2}
                onClick={() => void handleMerge()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                {merging ? 'กำลังรวมไฟล์ PDF...' : `รวมไฟล์ PDF (${items.length} ไฟล์)`}
              </button>

              {mergedBlob && (
                <DownloadButton
                  blob={mergedBlob}
                  filename="merged-document.pdf"
                  label={`ดาวน์โหลด PDF (${formatBytes(mergedBlob.size)})`}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
