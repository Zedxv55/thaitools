import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { canvasToBlob, stripFileExtension } from '../../../utils/fileUtils';
import { getPdfJs } from '../../../utils/pdfUtils';

interface RenderedPage {
  pageNumber: number;
  blob: Blob;
  previewUrl: string;
  filename: string;
}

export default function PdfToImagesTool() {
  const tool = getToolBySlug('pdf-to-images')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [format, setFormat] = useState<'image/png' | 'image/jpeg'>('image/jpeg');
  const [scale, setScale] = useState<number>(2);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
  }, [pages]);

  const convertPdf = async (file: File, fmt: 'image/png' | 'image/jpeg', renderScale: number) => {
    setProcessing(true);
    setError(null);
    pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setPages([]);

    try {
      const pdfjsLib = await getPdfJs();
      const bytes = new Uint8Array(await file.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({ data: bytes });
      const pdf = await loadingTask.promise;
      const limit = Math.min(pdf.numPages, 40);
      if (pdf.numPages > 40) {
        setError(`ไฟล์มี ${pdf.numPages} หน้า ระบบแปลง 40 หน้าแรกเพื่อป้องกันหน่วยความจำเบราว์เซอร์เต็ม`);
      }

      const ext = fmt === 'image/png' ? 'png' : 'jpg';
      const base = stripFileExtension(file.name);
      const rendered: RenderedPage[] = [];

      for (let i = 1; i <= limit; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: renderScale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport, canvas }).promise;
          const blob = await canvasToBlob(canvas, fmt, 0.92);
          rendered.push({
            pageNumber: i,
            blob,
            previewUrl: URL.createObjectURL(blob),
            filename: `${base}-page-${i}.${ext}`,
          });
        }
        page.cleanup();
      }
      await loadingTask.destroy();
      setPages(rendered);
    } catch {
      setError('ไม่สามารถอ่านไฟล์ PDF นี้ได้ ไฟล์อาจเสียหายหรือมีรหัสผ่านป้องกัน');
    } finally {
      setProcessing(false);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setSourceFile(f);
    await convertPdf(f, format, scale);
  };

  const handleZipDownload = async () => {
    if (!sourceFile || pages.length === 0) return;
    const { default: JSZip } = await import('jszip');
    const zip = new JSZip();
    pages.forEach((p) => zip.file(p.filename, p.blob));
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    triggerBlobDownload(zipBlob, `${stripFileExtension(sourceFile.name)}-images.zip`);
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

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <label htmlFor="pdf-img-fmt" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              รูปแบบภาพปลายทาง
            </label>
            <select
              id="pdf-img-fmt"
              value={format}
              onChange={(e) => {
                const next = e.target.value as 'image/png' | 'image/jpeg';
                setFormat(next);
                if (sourceFile) void convertPdf(sourceFile, next, scale);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="image/jpeg">JPG (ขนาดเล็ก แชร์สะดวก)</option>
              <option value="image/png">PNG (คมชัดสูง ตัวอักษรไม่แตก)</option>
            </select>
          </div>

          <div>
            <label htmlFor="pdf-img-scale" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ความคมชัด (Resolution Scale)
            </label>
            <select
              id="pdf-img-scale"
              value={scale}
              onChange={(e) => {
                const next = Number(e.target.value);
                setScale(next);
                if (sourceFile) void convertPdf(sourceFile, format, next);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value={1}>1x (มาตรฐานดูบนจอ)</option>
              <option value={2}>2x (แนะนำ · คมชัดอ่านตัวหนังสือสบาย)</option>
              <option value={3}>3x (ความละเอียดสูงสำหรับงานพิมพ์)</option>
            </select>
          </div>
        </div>

        <ErrorBox message={error} />
        {processing && <p className="text-sm font-medium text-teal-700 dark:text-teal-400">กำลังแปลงหน้า PDF เป็นรูปภาพ...</p>}

        {pages.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">แปลงสำเร็จ {pages.length} หน้า</p>
              <button
                type="button"
                onClick={() => void handleZipDownload()}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white"
              >
                ดาวน์โหลดทุกรูป (.ZIP)
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {pages.map((p) => (
                <div key={p.pageNumber} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2.5">
                  <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">หน้า {p.pageNumber}</p>
                  <img src={p.previewUrl} alt={`หน้า ${p.pageNumber}`} className="h-52 w-full object-contain rounded bg-white" />
                  <div className="flex justify-end">
                    <DownloadButton blob={p.blob} filename={p.filename} label="ดาวน์โหลดภาพ" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
