import { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { getPdfInfoAndThumbnails, type PdfPageThumbnail } from '../../../utils/pdfUtils';

export default function PdfRotateTool() {
  const tool = getToolBySlug('pdf-rotate')!;
  const [file, setFile] = useState<File | null>(null);
  const [pdfBytes, setPdfBytes] = useState<Uint8Array | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [thumbnails, setThumbnails] = useState<PdfPageThumbnail[]>([]);
  const [pageRotations, setPageRotations] = useState<number[]>([]); // extra degrees 0, 90, 180, 270 per page
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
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
      setPageRotations(new Array(info.numPages).fill(0));
    } catch {
      setError('ไม่สามารถเปิดไฟล์ PDF นี้ได้ ไฟล์อาจเสียหายหรือมีการป้องกันด้วยรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  const rotateAll = (delta: number) => {
    setResultBlob(null);
    setPageRotations((prev) => prev.map((deg) => (deg + delta + 360) % 360));
  };

  const rotateSinglePage = (idx: number, delta: number) => {
    setResultBlob(null);
    setPageRotations((prev) => prev.map((deg, i) => (i === idx ? (deg + delta + 360) % 360 : deg)));
  };

  const handleSavePdf = async () => {
    if (!pdfBytes || !file) return;
    setSaving(true);
    setError(null);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const doc = await PDFDocument.load(pdfBytes);
      const pages = doc.getPages();

      pages.forEach((page, idx) => {
        const delta = pageRotations[idx] ?? 0;
        if (delta !== 0) {
          const currentAngle = page.getRotation().angle;
          page.setRotation(degrees((currentAngle + delta) % 360));
        }
      });

      const outBytes = await doc.save();
      setResultBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }));
    } catch {
      setError('ไม่สามารถบันทึกการหมุนหน้า PDF ได้');
    } finally {
      setSaving(false);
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

        {loading && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังโหลดตัวอย่างหน้า PDF...</p>}
        <ErrorBox message={error} />

        {file && numPages > 0 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                {file.name} · <span className="tabular-nums">{numPages} หน้า</span>
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => rotateAll(90)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-teal-500"
                >
                  <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>หมุนทุกหน้า +90°</span>
                </button>
                <button
                  type="button"
                  onClick={() => rotateAll(180)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-teal-500"
                >
                  หมุนทุกหน้า 180°
                </button>
                <button
                  type="button"
                  onClick={() => rotateAll(270)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100 hover:border-teal-500"
                >
                  หมุนทุกหน้า 270°
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setResultBlob(null);
                    setPageRotations(new Array(numPages).fill(0));
                  }}
                  className="text-xs font-medium text-slate-500 hover:underline px-2"
                >
                  รีเซ็ต
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
              {thumbnails.map((thumb) => {
                const idx = thumb.pageNumber - 1;
                const deg = pageRotations[idx] ?? 0;
                return (
                  <div
                    key={thumb.pageNumber}
                    className="flex flex-col items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5"
                  >
                    <div className="flex h-36 w-full items-center justify-center overflow-hidden rounded bg-slate-100 dark:bg-slate-950 p-2">
                      <img
                        src={thumb.dataUrl}
                        alt={`ตัวอย่างหน้า ${thumb.pageNumber}`}
                        style={{ transform: `rotate(${deg}deg)` }}
                        className="max-h-28 max-w-full object-contain transition-transform duration-200"
                      />
                    </div>
                    <div className="mt-2 flex w-full items-center justify-between gap-1 text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                        หน้า {thumb.pageNumber} {deg > 0 ? `(${deg}°)` : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => rotateSinglePage(idx, 90)}
                        aria-label={`หมุนหน้า ${thumb.pageNumber} 90 องศา`}
                        className="rounded border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-teal-700 dark:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        +90°
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSavePdf()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white transition-colors"
              >
                {saving ? 'กำลังบันทึกไฟล์ PDF...' : 'บันทึกไฟล์ PDF ที่หมุนแล้ว'}
              </button>

              {resultBlob && (
                <DownloadButton
                  blob={resultBlob}
                  filename={`${stripFileExtension(file.name)}-rotated.pdf`}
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
