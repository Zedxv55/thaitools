import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { getPdfInfoAndThumbnails, type PdfPageThumbnail } from '../../../utils/pdfUtils';
import { parsePageRange } from '../../../utils/textUtils';

export default function PdfRemovePagesTool() {
  const tool = getToolBySlug('pdf-remove-pages')!;
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [thumbnails, setThumbnails] = useState<PdfPageThumbnail[]>([]);
  const [pagesToRemove, setPagesToRemove] = useState<number[]>([]);
  const [rangeText, setRangeText] = useState<string>('');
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
      const info = await getPdfInfoAndThumbnails(bytes, { maxPages: 40, scale: 0.28 });
      setFile(f);
      setPdfBytes(bytes);
      setNumPages(info.numPages);
      setThumbnails(info.thumbnails);
      setPagesToRemove([]);
      setRangeText('');
    } catch {
      setError('ไม่สามารถเปิดไฟล์ PDF ได้ ไฟล์อาจเสียหายหรือมีการป้องกันด้วยรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  const toggleRemovePage = (zeroIndex: number) => {
    setResultBlob(null);
    setError(null);
    setPagesToRemove((prev) => {
      const next = prev.includes(zeroIndex)
        ? prev.filter((i) => i !== zeroIndex)
        : [...prev, zeroIndex].sort((a, b) => a - b);
      setRangeText(next.map((i) => i + 1).join(','));
      return next;
    });
  };

  const handleRemovePages = async () => {
    if (!pdfBytes || !file) return;
    setError(null);
    let removeIndices = pagesToRemove;
    if (rangeText.trim()) {
      try {
        removeIndices = parsePageRange(rangeText, numPages);
        setPagesToRemove(removeIndices);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'ช่วงหน้าที่ต้องการลบไม่ถูกต้อง');
        return;
      }
    }

    if (removeIndices.length === 0) {
      setError('กรุณาเลือกหน้าที่ต้องการลบอย่างน้อย 1 หน้า');
      return;
    }

    const removeSet = new Set(removeIndices);
    const keepIndices = Array.from({ length: numPages }, (_, i) => i).filter((i) => !removeSet.has(i));
    if (keepIndices.length === 0) {
      setError('ไม่สามารถลบหน้าทั้งหมดได้ ต้องเหลือไว้อย่างน้อย 1 หน้า');
      return;
    }

    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcDoc = await PDFDocument.load(pdfBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, keepIndices);
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      setResultBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }));
    } catch {
      setError('เกิดข้อผิดพลาดในการลบหน้า PDF');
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

        {loading && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังโหลดหน้าเอกสาร...</p>}
        <ErrorBox message={error} />

        {file && numPages > 0 && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-3">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {file.name} · ทั้งหมด {numPages} หน้า (เลือกที่จะลบ{' '}
                <strong className="text-rose-600 dark:text-rose-400 tabular-nums">{pagesToRemove.length}</strong> หน้า · เหลือ{' '}
                <strong className="text-teal-700 dark:text-teal-400 tabular-nums">{numPages - pagesToRemove.length}</strong> หน้า)
              </p>
              <div>
                <label htmlFor="remove-range" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  ระบุเลขหน้าที่ต้องการลบ (เช่น 2,4-6) หรือคลิกที่ภาพด้านล่าง
                </label>
                <input
                  id="remove-range"
                  type="text"
                  value={rangeText}
                  onChange={(e) => {
                    setRangeText(e.target.value);
                    setResultBlob(null);
                  }}
                  placeholder="เช่น 1, 3-5"
                  className="w-full max-w-md rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-code"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {thumbnails.map((thumb) => {
                const idx = thumb.pageNumber - 1;
                const marked = pagesToRemove.includes(idx);
                return (
                  <button
                    key={thumb.pageNumber}
                    type="button"
                    onClick={() => toggleRemovePage(idx)}
                    aria-pressed={marked}
                    className={`relative flex flex-col items-center rounded-xl border p-2 transition-colors ${
                      marked
                        ? 'border-rose-500 bg-rose-50/70 dark:bg-rose-950/40 opacity-75'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-teal-500'
                    }`}
                  >
                    {marked && (
                      <span className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-md bg-rose-600 text-white">
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    )}
                    <img src={thumb.dataUrl} alt={`หน้า ${thumb.pageNumber}`} className="h-32 w-full object-contain rounded bg-white" />
                    <span className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                      หน้า {thumb.pageNumber} {marked ? '(ลบ)' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleRemovePages()}
                className="rounded-lg bg-rose-600 hover:bg-rose-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white"
              >
                {processing ? 'กำลังลบหน้า PDF...' : 'ลบหน้าที่เลือกและสร้างไฟล์ใหม่'}
              </button>

              {resultBlob && (
                <DownloadButton
                  blob={resultBlob}
                  filename={`${stripFileExtension(file.name)}-cleaned.pdf`}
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
