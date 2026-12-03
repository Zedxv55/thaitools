import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';

export default function QrCodeReaderTool() {
  const tool = getToolBySlug('qr-code-reader')!;
  const [decodedText, setDecodedText] = useState<string>('');
  const [previewSrc, setPreviewSrc] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFiles = async (files: File[]) => {
    setError(null);
    setDecodedText('');
    const f = files[0];
    if (!f) return;

    const url = URL.createObjectURL(f);
    setPreviewSrc((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });

    try {
      const img = new Image();
      img.src = url;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('ไม่สามารถโหลดไฟล์รูปภาพได้'));
      });

      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('ไม่สามารถสร้าง Canvas 2D ได้');
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const jsQR = (await import('jsqr')).default;
      const result = jsQR(imageData.data, imageData.width, imageData.height, {
        inversionAttempts: 'attemptBoth',
      });

      if (!result) {
        setError('ไม่พบ QR Code ที่ชัดเจนในรูปภาพนี้ กรุณาลองครอปภาพให้เห็นตัว QR ชัดขึ้น');
      } else {
        setDecodedText(result.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสแกนอ่านรูปภาพนี้ได้');
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          accept="image/*"
          allowedExtensionsLabel="PNG, JPG, WebP, GIF"
          title="อัปโหลดหรือลากรูปภาพ QR Code / สลิปโอนเงินมาวางที่นี่ (อ่านในเครื่อง 100%)"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={error} />

        {(previewSrc || decodedText) && (
          <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-5 items-start">
            {previewSrc && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 flex justify-center">
                <img src={previewSrc} alt="รูปภาพ QR Code ที่อัปโหลด" className="max-h-56 w-auto rounded-lg object-contain" />
              </div>
            )}
            <ResultBox title="ข้อมูลที่ถอดรหัสจาก QR Code" value={decodedText} mono />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
