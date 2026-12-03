import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { BeforeAfterSize, DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';
import { stripJpegExifSegments } from '../../../utils/imageDocUtils';

export default function ExifRemoverTool() {
  const tool = getToolBySlug('exif-remover')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [cleanBlob, setCleanBlob] = useState<Blob | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setProcessing(true);
    setError(null);
    setStatusMessage('');

    let tempUrl = '';
    try {
      const isJpeg =
        file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name);

      if (isJpeg) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        const { cleaned, removedSegments } = stripJpegExifSegments(bytes);
        const blob = new Blob([new Uint8Array(cleaned)], { type: 'image/jpeg' });
        setCleanBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        setStatusMessage(
          removedSegments > 0
            ? `ลบข้อมูล EXIF / XMP / พิกัด GPS ออกแบบ Lossless สำเร็จ (${removedSegments} ส่วน)`
            : 'ไม่พบข้อมูล EXIF / GPS ในไฟล์ JPEG นี้ และสร้างไฟล์สะอาดให้เรียบร้อย',
        );
      } else {
        const loaded = await loadImageFromFile(file);
        tempUrl = loaded.objectUrl;
        const canvas = document.createElement('canvas');
        canvas.width = loaded.width;
        canvas.height = loaded.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับ Canvas');
        ctx.drawImage(loaded.image, 0, 0);
        const mime = file.type === 'image/webp' ? 'image/webp' : 'image/png';
        const blob = await canvasToBlob(canvas, mime, 0.95);
        setCleanBlob(blob);
        setPreviewUrl(URL.createObjectURL(blob));
        setStatusMessage('สร้างไฟล์ภาพใหม่ที่ปราศจาก Metadata / EXIF / GPS เรียบร้อยแล้ว');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถล้างข้อมูล EXIF ออกจากภาพได้');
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
          allowedExtensionsLabel="JPG, JPEG, PNG, WEBP"
          onFilesSelected={(files) => void handleFile(files)}
        />

        {processing && (
          <p className="text-sm text-slate-600 dark:text-slate-300">กำลังตรวจสอบและลบข้อมูล Metadata...</p>
        )}

        <ErrorBox message={error} />

        {cleanBlob && sourceFile && previewUrl && (
          <div className="space-y-4">
            {statusMessage && (
              <div className="rounded-xl border border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">
                {statusMessage}
              </div>
            )}

            <BeforeAfterSize beforeBytes={sourceFile.size} afterBytes={cleanBlob.size} />

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
              <img src={previewUrl} alt="ภาพที่ลบ EXIF แล้ว" className="max-h-80 mx-auto rounded shadow-sm" />
            </div>

            <div className="flex justify-end">
              <DownloadButton
                blob={cleanBlob}
                filename={`${stripFileExtension(sourceFile.name)}-no-exif.${cleanBlob.type === 'image/png' ? 'png' : cleanBlob.type === 'image/webp' ? 'webp' : 'jpg'}`}
                label="ดาวน์โหลดภาพที่ลบ EXIF แล้ว"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
