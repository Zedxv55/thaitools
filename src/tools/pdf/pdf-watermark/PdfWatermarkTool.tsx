import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes, stripFileExtension } from '../../../utils/fileUtils';
import { renderTextLabelToPngBytes } from '../../../utils/pdfUtils';

export default function PdfWatermarkTool() {
  const tool = getToolBySlug('pdf-watermark')!;
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('เอกสารลับ · ใช้ภายในองค์กร');
  const [color, setColor] = useState<string>('#dc2626');
  const [opacity, setOpacity] = useState<number>(25);
  const [fontSize, setFontSize] = useState<number>(36);
  const [angle, setAngle] = useState<number>(35);
  const [tileMode, setTileMode] = useState<boolean>(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async (targetFile = file) => {
    if (!targetFile) {
      setError('กรุณาอัปโหลดไฟล์ PDF ก่อน');
      return;
    }
    if (!text.trim()) {
      setError('กรุณากรอกข้อความลายน้ำ');
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const { PDFDocument, degrees } = await import('pdf-lib');
      const srcBytes = new Uint8Array(await targetFile.arrayBuffer());
      const doc = await PDFDocument.load(srcBytes);

      const { pngBytes, width: labelW, height: labelH } = await renderTextLabelToPngBytes({
        text: text.trim(),
        fontSize,
        color,
        opacity: opacity / 100,
        padding: 12,
      });
      const img = await doc.embedPng(pngBytes);
      const pages = doc.getPages();

      for (const page of pages) {
        const { width, height } = page.getSize();
        if (tileMode) {
          const stepX = Math.max(180, labelW * 1.15);
          const stepY = Math.max(140, labelH * 2.4);
          for (let y = 40; y < height; y += stepY) {
            for (let x = 20; x < width; x += stepX) {
              page.drawImage(img, {
                x,
                y,
                width: labelW * 0.75,
                height: labelH * 0.75,
                rotate: degrees(angle),
              });
            }
          }
        } else {
          page.drawImage(img, {
            x: (width - labelW) / 2,
            y: (height - labelH) / 2,
            width: labelW,
            height: labelH,
            rotate: degrees(angle),
          });
        }
      }

      const outBytes = await doc.save();
      setResultBlob(new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' }));
    } catch {
      setError('ไม่สามารถใส่ลายน้ำลงในไฟล์ PDF นี้ได้');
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
            }
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div className="md:col-span-2">
            <label htmlFor="pdf-wm-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ข้อความลายน้ำ (รองรับภาษาไทย/อังกฤษ)
            </label>
            <input
              id="pdf-wm-text"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              <label htmlFor="pdf-wm-opacity">ความทึบ (Opacity)</label>
              <span className="font-mono-code">{opacity}%</span>
            </div>
            <input
              id="pdf-wm-opacity"
              type="range"
              min={8}
              max={85}
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              <label htmlFor="pdf-wm-size">ขนาดอักษร ({fontSize}px)</label>
              <label htmlFor="pdf-wm-angle">มุมเอียง ({angle}°)</label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input
                id="pdf-wm-size"
                type="range"
                min={18}
                max={72}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
              <input
                id="pdf-wm-angle"
                type="range"
                min={-60}
                max={60}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <label htmlFor="pdf-wm-color" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              สีข้อความ
            </label>
            <input id="pdf-wm-color" type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-8 w-12 rounded cursor-pointer" />
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={tileMode} onChange={(e) => setTileMode(e.target.checked)} className="h-4 w-4 accent-teal-600 rounded" />
              <span>ปูลายน้ำซ้ำทั่วทั้งหน้า</span>
            </label>
          </div>
        </div>

        <ErrorBox message={error} />

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={!file || processing}
            onClick={() => void handleApply()}
            className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-5 py-2.5 text-sm font-medium text-white"
          >
            {processing ? 'กำลังฝังลายน้ำลง PDF...' : 'ใส่ลายน้ำลง PDF'}
          </button>

          {resultBlob && file && (
            <DownloadButton
              blob={resultBlob}
              filename={`${stripFileExtension(file.name)}-watermarked.pdf`}
              label={`ดาวน์โหลด PDF (${formatBytes(resultBlob.size)})`}
            />
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
