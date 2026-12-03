import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

export default function CopyCertifyWatermarkTool() {
  const tool = getToolBySlug('copy-certify-watermark')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [purpose, setPurpose] = useState<string>('ใช้สำหรับสมัครงานเท่านั้น');
  const [certifyText, setCertifyText] = useState<string>('สำเนาถูกต้อง');
  const [signerName, setSignerName] = useState<string>('');
  const [dateText, setDateText] = useState<string>(() => {
    const now = new Date();
    const d = now.getDate();
    const m = now.getMonth() + 1;
    const y = now.getFullYear() + 543;
    return `${d}/${m}/${y}`;
  });
  const [inkColor, setInkColor] = useState<string>('#1e3a8a');
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const renderCertifiedCopy = async (file = sourceFile) => {
    if (!file) return;
    if (!purpose.trim()) {
      setError('กรุณาระบุวัตถุประสงค์การใช้งาน เช่น "ใช้สำหรับเปิดบัญชีธนาคารเท่านั้น"');
      return;
    }
    setProcessing(true);
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;
      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');

      ctx.drawImage(loaded.image, 0, 0);

      // Draw Thai standard diagonal parallel lines & purpose across the card copy
      const baseUnit = Math.max(14, Math.round(Math.min(loaded.width, loaded.height) * 0.036));
      ctx.save();
      ctx.translate(loaded.width * 0.5, loaded.height * 0.52);
      ctx.rotate((-24 * Math.PI) / 180);

      const lineSpan = Math.max(loaded.width, loaded.height) * 0.9;
      ctx.strokeStyle = inkColor;
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = Math.max(2, Math.round(baseUnit * 0.12));

      // Top & bottom parallel strike lines
      ctx.beginPath();
      ctx.moveTo(-lineSpan / 2, -baseUnit * 1.15);
      ctx.lineTo(lineSpan / 2, -baseUnit * 1.15);
      ctx.moveTo(-lineSpan / 2, baseUnit * 1.15);
      ctx.lineTo(lineSpan / 2, baseUnit * 1.15);
      ctx.stroke();

      ctx.fillStyle = inkColor;
      ctx.font = `700 ${baseUnit}px "Noto Sans Thai", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(purpose.trim(), 0, -baseUnit * 0.32);

      if (dateText.trim()) {
        ctx.font = `600 ${Math.round(baseUnit * 0.82)}px "Noto Sans Thai", sans-serif`;
        ctx.fillText(`วันที่ ${dateText.trim()}`, 0, baseUnit * 0.45);
      }
      ctx.restore();

      // Bottom-right certify stamp & signature
      ctx.save();
      ctx.fillStyle = inkColor;
      ctx.globalAlpha = 0.9;
      ctx.textAlign = 'right';
      const rightX = loaded.width - baseUnit * 1.2;
      const bottomY = loaded.height - baseUnit * 1.4;
      ctx.font = `700 ${Math.round(baseUnit * 0.95)}px "Noto Sans Thai", sans-serif`;
      ctx.fillText(certifyText.trim() || 'สำเนาถูกต้อง', rightX, bottomY - baseUnit * 1.2);
      if (signerName.trim()) {
        ctx.font = `500 ${Math.round(baseUnit * 0.8)}px "Noto Sans Thai", sans-serif`;
        ctx.fillText(`(${signerName.trim()})`, rightX, bottomY);
      }
      ctx.restore();

      const jpgBlob = await canvasToBlob(canvas, 'image/jpeg', 0.92);
      const url = URL.createObjectURL(jpgBlob);
      setResultBlob(jpgBlob);
      setPreviewUrl(url);

      // Export printable A4 PDF as well
      const { PDFDocument } = await import('pdf-lib');
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]);
      const embedded = await pdfDoc.embedJpg(new Uint8Array(await jpgBlob.arrayBuffer()));
      const maxW = 515;
      const scale = Math.min(maxW / loaded.width, 720 / loaded.height);
      const drawW = loaded.width * scale;
      const drawH = loaded.height * scale;
      page.drawImage(embedded, {
        x: (595.28 - drawW) / 2,
        y: (841.89 - drawH) / 2,
        width: drawW,
        height: drawH,
      });
      const pdfBytes = await pdfDoc.save();
      setPdfBlob(new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' }));
    } catch {
      setError('ไม่สามารถประมวลผลภาพสำเนาเอกสารได้');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      setProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP (ภาพถ่ายสำเนาบัตร)"
          onFilesSelected={(files) => {
            const f = files[0];
            if (f) {
              setSourceFile(f);
              void renderCertifiedCopy(f);
            }
          }}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div className="md:col-span-2">
            <label htmlFor="cc-purpose" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ข้อความขีดคร่อมระบุวัตถุประสงค์
            </label>
            <input
              id="cc-purpose"
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="เช่น ใช้สำหรับสมัครงานบริษัท ... เท่านั้น"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cc-cert" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              คำรับรอง
            </label>
            <input
              id="cc-cert"
              type="text"
              value={certifyText}
              onChange={(e) => setCertifyText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cc-date" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              วันที่ (พ.ศ.)
            </label>
            <input
              id="cc-date"
              type="text"
              value={dateText}
              onChange={(e) => setDateText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="cc-signer" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชื่อ-นามสกุลผู้รับรอง (ไม่บังคับ)
            </label>
            <input
              id="cc-signer"
              type="text"
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              placeholder="เช่น นายสมชาย ใจดี"
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex items-end gap-3">
            <div>
              <label htmlFor="cc-color" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                สีหมึกปากกา
              </label>
              <select
                id="cc-color"
                value={inkColor}
                onChange={(e) => setInkColor(e.target.value)}
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="#1e3a8a">น้ำเงิน (มาตรฐานราชการ)</option>
                <option value="#0f172a">ดำ</option>
                <option value="#b91c1c">แดง</option>
              </select>
            </div>

            {sourceFile && (
              <button
                type="button"
                disabled={processing}
                onClick={() => void renderCertifiedCopy(sourceFile)}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-45 px-4 py-2 text-sm font-medium text-white"
              >
                {processing ? 'กำลังสร้าง...' : 'อัปเดตตัวอย่าง'}
              </button>
            )}
          </div>
        </div>

        <ErrorBox message={error} />

        {previewUrl && resultBlob && sourceFile && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <img src={previewUrl} alt="ตัวอย่างสำเนาถูกต้อง" className="max-h-96 mx-auto rounded shadow-sm" />
            </div>

            <div className="flex flex-wrap justify-end gap-3">
              <DownloadButton blob={resultBlob} filename={`${stripFileExtension(sourceFile.name)}-certified.jpg`} label="ดาวน์โหลดภาพ (.JPG)" variant="secondary" />
              {pdfBlob && <DownloadButton blob={pdfBlob} filename={`${stripFileExtension(sourceFile.name)}-certified.pdf`} label="ดาวน์โหลด A4 (.PDF)" />}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
