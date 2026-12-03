import { useState } from 'react';
import { Check } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { getPdfInfoAndThumbnails, type PdfPageThumbnail } from '../../../utils/pdfUtils';
import { parsePageRange } from '../../../utils/textUtils';

export default function PdfSplitTool() {
  const tool = getToolBySlug('pdf-split')!;
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [thumbnails, setThumbnails] = useState<PdfPageThumbnail[]>([]);
  const [selectedPages, setSelectedPages] = useState<number[]>([]); // 0-indexed
  const [rangeInput, setRangeInput] = useState<string>('');
  const [splitMode, setSplitMode] = useState<'single' | 'zip'>('single');
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelected = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setLoading(true);
    setError(null);
    setResultBlob(null);
    try {
      const buffer = await f.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      const info = await getPdfInfoAndThumbnails(bytes, { maxPages: 40, scale: 0.3 });
      setFile(f);
      setPdfBytes(bytes);
      setNumPages(info.numPages);
      setThumbnails(info.thumbnails);
      const initialSelection = Array.from({ length: info.numPages }, (_, i) => i);
      setSelectedPages(initialSelection);
      setRangeInput(info.numPages > 1 ? `1-${info.numPages}` : '1');
    } catch {
      setError('ไม่สามารถเปิดไฟล์ PDF นี้ได้ ไฟล์อาจเสียหายหรือมีการป้องกันด้วยรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  const applyRangeText = () => {
    if (numPages === 0) return;
    setError(null);
    setResultBlob(null);
    try {
      const indices = parsePageRange(rangeInput, numPages);
      setSelectedPages(indices);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'รูปแบบช่วงหน้าไม่ถูกต้อง');
    }
  };

  const togglePage = (zeroIndex: number) => {
    setResultBlob(null);
    setError(null);
    setSelectedPages((prev) => {
      const exists = prev.includes(zeroIndex);
      const next = exists ? prev.filter((p) => p !== zeroIndex) : [...prev, zeroIndex].sort((a, b) => a - b);
      setRangeInput(next.map((n) => n + 1).join(','));
      return next;
    });
  };

  const handleSplit = async () => {
    if (!pdfBytes || !file) return;
    setError(null);

    let targetIndices = selectedPages;
    if (rangeInput.trim()) {
      try {
        targetIndices = parsePageRange(rangeInput, numPages);
        setSelectedPages(targetIndices);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'รูปแบบช่วงหน้าไม่ถูกต้อง');
        return;
      }
    }

    if (targetIndices.length === 0) {
      setError('กรุณาเลือกอย่างน้อย 1 หน้าเพื่อแยกไฟล์');
      return;
    }

    setProcessing(true);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcDoc = await PDFDocument.load(pdfBytes);

      if (splitMode === 'single') {
        const outDoc = await PDFDocument.create();
        const copied = await outDoc.copyPages(srcDoc, targetIndices);
        copied.forEach((p) => outDoc.addPage(p));
        const bytes = await outDoc.save();
        setResultBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }));
      } else {
        const { default: JSZip } = await import('jszip');
        const zip = new JSZip();
        const baseName = stripFileExtension(file.name);
        for (const pageIdx of targetIndices) {
          const singleDoc = await PDFDocument.create();
          const [copied] = await singleDoc.copyPages(srcDoc, [pageIdx]);
          singleDoc.addPage(copied);
          const bytes = await singleDoc.save();
          zip.file(`${baseName}-page-${pageIdx + 1}.pdf`, new Uint8Array(bytes));
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        triggerBlobDownload(zipBlob, `${baseName}-split-pages.zip`);
        setResultBlob(null);
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการแยกหน้า PDF กรุณาตรวจสอบไฟล์ต้นฉบับ');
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
          allowedExtensionsLabel="PDF"
          onFilesSelected={handleFileSelected}
        />

        {loading && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังสร้างภาพตัวอย่างหน้า PDF...</p>}
        <ErrorBox message={error} />

        {file && numPages > 0 && (
          <div className="space-y-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {file.name} · <span className="tabular-nums">{numPages} หน้า</span> (เลือกแล้ว{' '}
                  <strong className="text-teal-700 dark:text-teal-400 tabular-nums">{selectedPages.length}</strong> หน้า)
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      const all = Array.from({ length: numPages }, (_, i) => i);
                      setSelectedPages(all);
                      setRangeInput(`1-${numPages}`);
                    }}
                    className="text-teal-700 dark:text-teal-400 font-medium hover:underline"
                  >
                    เลือกทั้งหมด
                  </button>
                  <span aria-hidden="true">·</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPages([]);
                      setRangeInput('');
                    }}
                    className="text-slate-600 dark:text-slate-400 font-medium hover:underline"
                  >
                    ล้างที่เลือก
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1">
                  <label htmlFor="page-range" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    ระบุช่วงหน้า (เช่น 1-3,5)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="page-range"
                      type="text"
                      value={rangeInput}
                      onChange={(e) => setRangeInput(e.target.value)}
                      placeholder="เช่น 1-3,5"
                      className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-code text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={applyRangeText}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-800 dark:text-slate-100 hover:bg-slate-50"
                    >
                      ใช้ช่วงหน้านี้
                    </button>
                  </div>
                </div>

                <div className="sm:w-64">
                  <label htmlFor="split-mode" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    รูปแบบไฟล์ปลายทาง
                  </label>
                  <select
                    id="split-mode"
                    value={splitMode}
                    onChange={(e) => {
                      setSplitMode(e.target.value as 'single' | 'zip');
                      setResultBlob(null);
                    }}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="single">รวมหน้าที่เลือกเป็น 1 PDF</option>
                    <option value="zip">แยกไฟล์เดี่ยวทีละหน้า (.ZIP)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Thumbnail Grid */}
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                คลิกที่ภาพตัวอย่างเพื่อเลือกหรือยกเลิกหน้า {numPages > 40 ? '(แสดงตัวอย่าง 40 หน้าแรก)' : ''}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                {thumbnails.map((thumb) => {
                  const idx = thumb.pageNumber - 1;
                  const active = selectedPages.includes(idx);
                  return (
                    <button
                      key={thumb.pageNumber}
                      type="button"
                      onClick={() => togglePage(idx)}
                      aria-pressed={active}
                      className={`relative flex flex-col items-center rounded-xl border p-2 transition-colors text-left ${
                        active
                          ? 'border-teal-600 bg-teal-50/60 dark:bg-teal-950/40'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 opacity-65 hover:opacity-100'
                      }`}
                    >
                      <span
                        className={`absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-md text-xs ${
                          active ? 'bg-teal-600 text-white' : 'bg-slate-200 dark:bg-slate-700 text-transparent'
                        }`}
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <img
                        src={thumb.dataUrl}
                        alt={`หน้า ${thumb.pageNumber}`}
                        className="h-32 w-full object-contain rounded bg-white"
                      />
                      <span className="mt-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                        หน้า {thumb.pageNumber}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleSplit()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                {processing
                  ? 'กำลังแยกหน้า PDF...'
                  : splitMode === 'single'
                    ? 'แยกหน้าที่เลือกเป็น PDF'
                    : 'แยกเป็นไฟล์เดี่ยว (.ZIP)'}
              </button>

              {resultBlob && (
                <DownloadButton
                  blob={resultBlob}
                  filename={`${stripFileExtension(file.name)}-extracted.pdf`}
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
