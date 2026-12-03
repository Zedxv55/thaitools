import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { renderTextLabelToPngBytes } from '../../../utils/pdfUtils';

type NumberPosition = 'bottom-center' | 'bottom-right' | 'bottom-left' | 'top-right';

export default function PdfPageNumbersTool() {
  const tool = getToolBySlug('pdf-page-numbers')!;
  const [file, setFile] = useState<File | null>(null);
  const [position, setPosition] = useState<NumberPosition>('bottom-center');
  const [formatStyle, setFormatStyle] = useState<'thai' | 'slash' | 'simple'>('thai');
  const [startNum, setStartNum] = useState<number>(1);
  const [fontSize, setFontSize] = useState<number>(12);
  const [skipFirstPage, setSkipFirstPage] = useState<boolean>(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async (targetFile = file) => {
    if (!targetFile) {
      setError('กรุณาอัปโหลดไฟล์ PDF ก่อน');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const { PDFDocument } = await import('pdf-lib');
      const srcBytes = new Uint8Array(await targetFile.arrayBuffer());
      const doc = await PDFDocument.load(srcBytes);
      const pages = doc.getPages();
      const total = pages.length;

      for (let i = 0; i < total; i++) {
        if (skipFirstPage && i === 0) continue;
        const page = pages[i];
        const { width, height } = page.getSize();
        const displayNum = i + startNum;
        const totalDisplay = total + startNum - 1;
        const label =
          formatStyle === 'thai'
            ? `หน้า ${displayNum} / ${totalDisplay}`
            : formatStyle === 'slash'
              ? `${displayNum} / ${totalDisplay}`
              : `${displayNum}`;

        const { pngBytes, width: labelW, height: labelH } = await renderTextLabelToPngBytes({
          text: label,
          fontSize,
          color: '#1e293b',
          padding: 4,
        });
        const img = await doc.embedPng(pngBytes);
        const margin = 24;

        let x = (width - labelW) / 2;
        let y = margin;
        if (position === 'bottom-right') x = width - labelW - margin;
        else if (position === 'bottom-left') x = margin;
        else if (position === 'top-right') {
          x = width - labelW - margin;
          y = height - labelH - margin;
        }

        page.drawImage(img, { x, y, width: labelW, height: labelH });
      }

      const outBytes = await doc.save();
      setResultBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }));
    } catch {
      setError('ไม่สามารถใส่เลขหน้าในไฟล์ PDF นี้ได้ ไฟล์อาจเสียหายหรือถูกล็อก');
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
          onFilesSelected={(files) => {
            const f = files[0];
            if (f) {
              setFile(f);
              setResultBlob(null);
              void handleApply(f);
            }
          }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div>
            <label htmlFor="pn-pos" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ตำแหน่งเลขหน้า
            </label>
            <select
              id="pn-pos"
              value={position}
              onChange={(e) => setPosition(e.target.value as NumberPosition)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="bottom-center">ล่างกึ่งกลาง</option>
              <option value="bottom-right">ล่างขวา</option>
              <option value="bottom-left">ล่างซ้าย</option>
              <option value="top-right">บนขวา</option>
            </select>
          </div>

          <div>
            <label htmlFor="pn-fmt" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              รูปแบบข้อความ
            </label>
            <select
              id="pn-fmt"
              value={formatStyle}
              onChange={(e) => setFormatStyle(e.target.value as 'thai' | 'slash' | 'simple')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              <option value="thai">หน้า 1 / 10 (ภาษาไทย)</option>
              <option value="slash">1 / 10</option>
              <option value="simple">1 (ตัวเลขเดี่ยว)</option>
            </select>
          </div>

          <div>
            <label htmlFor="pn-start" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              เลขเริ่มต้น
            </label>
            <input
              id="pn-start"
              type="number"
              min={1}
              max={9999}
              value={startNum}
              onChange={(e) => setStartNum(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm font-mono-code"
            />
          </div>

          <div>
            <label htmlFor="pn-size" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ขนาดตัวอักษร ({fontSize} pt)
            </label>
            <input
              id="pn-size"
              type="range"
              min={9}
              max={20}
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full accent-teal-600 mt-2"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={skipFirstPage}
              onChange={(e) => setSkipFirstPage(e.target.checked)}
              className="h-4 w-4 accent-teal-600 rounded"
            />
            <span>ข้ามหน้าแรก (ไม่ใส่เลขหน้าบนหน้าปก)</span>
          </label>

          <div className="flex flex-wrap items-center gap-3">
            {file && (
              <button
                type="button"
                disabled={processing}
                onClick={() => void handleApply(file)}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2 text-sm font-medium text-white"
              >
                {processing ? 'กำลังใส่เลขหน้า...' : 'อัปเดตเลขหน้า PDF'}
              </button>
            )}
            {resultBlob && file && (
              <DownloadButton
                blob={resultBlob}
                filename={`${stripFileExtension(file.name)}-numbered.pdf`}
                label={`ดาวน์โหลด PDF (${formatBytes(resultBlob.size)})`}
              />
            )}
          </div>
        </div>

        <ErrorBox message={error} />
      </div>
    </ToolLayout>
  );
}
