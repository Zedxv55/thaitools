import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { buildIcoFromPngBuffers } from '../../../utils/seoWebUtils';

const FAVICON_SIZES = [16, 32, 48, 180, 192, 512] as const;

export default function FaviconGeneratorTool() {
  const tool = getToolBySlug('favicon-generator')!;
  const [previews, setPreviews] = useState<Array<{ size: number; url: string }>>([]);
  const [zipBlob, setZipBlob] = useState<Blob | null>(null);
  const [icoBlob, setIcoBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const htmlSnippet = `<link rel="icon" type="image/x-icon" href="/favicon.ico" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />`;

  const handleFiles = async (files: File[]) => {
    setError(null);
    const f = files[0];
    if (!f) return;
    setIsProcessing(true);

    try {
      const objUrl = URL.createObjectURL(f);
      const img = new Image();
      img.src = objUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('ไม่สามารถเปิดไฟล์รูปภาพนี้ได้'));
      });

      const JSZip = (await import('jszip')).default;
      const zip = new JSZip();
      const icoInputs: Array<{ size: number; pngBytes: Uint8Array }> = [];
      const nextPreviews: Array<{ size: number; url: string }> = [];

      for (const size of FAVICON_SIZES) {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Canvas 2D ไม่พร้อมใช้งาน');
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, size, size);

        const pngBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('สร้างไฟล์ PNG ไม่สำเร็จ'))), 'image/png');
        });
        const buf = new Uint8Array(await pngBlob.arrayBuffer());
        const fileName =
          size === 180
            ? 'apple-touch-icon.png'
            : size === 192 || size === 512
              ? `android-chrome-${size}x${size}.png`
              : `favicon-${size}x${size}.png`;
        zip.file(fileName, buf);
        if (size <= 48) icoInputs.push({ size, pngBytes: buf });
        nextPreviews.push({ size, url: canvas.toDataURL('image/png') });
      }

      URL.revokeObjectURL(objUrl);

      const icoBytes = buildIcoFromPngBuffers(icoInputs);
      const icoFileBlob = new Blob([icoBytes.buffer as ArrayBuffer], { type: 'image/x-icon' });
      zip.file('favicon.ico', icoBytes);
      const generatedZip = await zip.generateAsync({ type: 'blob' });

      setIcoBlob(icoFileBlob);
      setZipBlob(generatedZip);
      setPreviews(nextPreviews);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดระหว่างสร้าง Favicon');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          accept="image/*"
          allowedExtensionsLabel="PNG, JPG, SVG, WebP (แนะนำสี่เหลี่ยมจัตุรัส 512×512 px ขึ้นไป)"
          title="อัปโหลดภาพโลโก้เพื่อสร้างชุด Favicon ครบทุกขนาด (16–512 px + .ico)"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={error} />

        {isProcessing && <p className="text-sm text-teal-700 dark:text-teal-400">กำลังสร้างชุด Favicon ครบทุกขนาด...</p>}

        {previews.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <DownloadButton blob={zipBlob} filename="favicon-pack.zip" label="ดาวน์โหลดทั้งหมด (.zip)" />
              <DownloadButton blob={icoBlob} filename="favicon.ico" label="ดาวน์โหลดเฉพาะ favicon.ico" variant="secondary" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {previews.map((p) => (
                <div key={p.size} className="flex flex-col items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3">
                  <img
                    src={p.url}
                    alt={`Favicon ${p.size}x${p.size}`}
                    className="h-12 w-12 object-contain rounded"
                  />
                  <span className="font-mono-code text-xs text-slate-600 dark:text-slate-300">
                    {p.size}×{p.size}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <ResultBox title="โค้ด HTML สำหรับติดตั้ง Favicon ใน <head>" value={htmlSnippet} mono />
      </div>
    </ToolLayout>
  );
}
