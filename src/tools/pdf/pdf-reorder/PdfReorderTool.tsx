import { useState } from 'react';
import { ArrowDown, ArrowUp, Repeat } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { getPdfInfoAndThumbnails, type PdfPageThumbnail } from '../../../utils/pdfUtils';

export default function PdfReorderTool() {
  const tool = getToolBySlug('pdf-reorder')!;
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [items, setItems] = useState<Array<{ origIndex: number; thumb: PdfPageThumbnail | null }>>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setLoading(true);
    setError(null);
    setResultBlob(null);
    try {
      const bytes = new Uint8Array(await f.arrayBuffer());
      const info = await getPdfInfoAndThumbnails(bytes, { maxPages: 60, scale: 0.25 });
      setFile(f);
      setPdfBytes(bytes);
      setTotalPages(info.numPages);
      setItems(
        Array.from({ length: info.numPages }, (_, i) => ({
          origIndex: i,
          thumb: info.thumbnails[i] ?? null,
        })),
      );
    } catch {
      setError('ไม่สามารถเปิดไฟล์ PDF ได้ ไฟล์อาจเสียหายหรือมีการป้องกันด้วยรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  const moveItem = (pos: number, dir: -1 | 1) => {
    const target = pos + dir;
    if (target < 0 || target >= items.length) return;
    setResultBlob(null);
    setItems((prev) => {
      const next = [...prev];
      const [moved] = next.splice(pos, 1);
      next.splice(target, 0, moved);
      return next;
    });
  };

  const handleReverseAll = () => {
    setResultBlob(null);
    setItems((prev) => [...prev].reverse());
  };

  const handleSave = async () => {
    if (!pdfBytes || items.length === 0) return;
    setProcessing(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(
        srcDoc,
        items.map((it) => it.origIndex),
      );
      copied.forEach((p) => outDoc.addPage(p));
      const bytes = await outDoc.save();
      setResultBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
    } catch {
      setError('เกิดข้อผิดพลาดในการบันทึก PDF ลำดับใหม่');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="application/pdf,.pdf"
          maxSizeBytes={30 * 1024 * 1024}
          allowedExtensionsLabel="PDF (สูงสุด 30 MB)"
          onFilesSelected={handleFilesSelected}
        />

        {loading && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังเรนเดอร์หน้า PDF...</p>}
        <ErrorBox message={error} />

        {file && totalPages > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {file.name} · {totalPages} หน้า (กดลูกศรเพื่อสลับตำแหน่ง)
              </p>
              <button
                type="button"
                onClick={handleReverseAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
              >
                <Repeat className="h-3.5 w-3.5" aria-hidden="true" />
                <span>กลับลำดับหน้าทั้งหมด (หลัง→หน้า)</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {items.map((it, pos) => (
                <div
                  key={`${it.origIndex}-${pos}`}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 flex flex-col items-center gap-2"
                >
                  <span className="text-xs font-semibold text-teal-700 dark:text-teal-400 tabular-nums">
                    ตำแหน่ง {pos + 1} (เดิม #{it.origIndex + 1})
                  </span>
                  {it.thumb ? (
                    <img src={it.thumb.dataUrl} alt={`หน้าเดิม ${it.origIndex + 1}`} className="h-28 w-full object-contain rounded bg-white" />
                  ) : (
                    <div className="h-28 w-full flex items-center justify-center rounded bg-slate-100 dark:bg-slate-800 text-xs text-slate-500">
                      หน้า {it.origIndex + 1}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={pos === 0}
                      onClick={() => moveItem(pos, -1)}
                      aria-label={`ย้ายหน้า ${it.origIndex + 1} ขึ้น`}
                      className="rounded border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-50"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={pos === items.length - 1}
                      onClick={() => moveItem(pos, 1)}
                      aria-label={`ย้ายหน้า ${it.origIndex + 1} ลง`}
                      className="rounded border border-slate-200 dark:border-slate-700 p-1.5 text-slate-700 dark:text-slate-200 disabled:opacity-30 hover:bg-slate-50"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleSave()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white"
              >
                {processing ? 'กำลังบันทึก PDF...' : 'บันทึก PDF ลำดับใหม่'}
              </button>

              {resultBlob && (
                <DownloadButton
                  blob={resultBlob}
                  filename={`${stripFileExtension(file.name)}-reordered.pdf`}
                  label={`ดาวน์โหลด PDF (${formatBytes(resultBlob.size)})`}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
