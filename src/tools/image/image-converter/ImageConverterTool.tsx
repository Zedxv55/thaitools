import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';

type TargetFormat = 'image/jpeg' | 'image/png' | 'image/webp';

const FORMAT_OPTIONS: Array<{ mime: TargetFormat; label: string; ext: string; note: string }> = [
  { mime: 'image/jpeg', label: 'JPG (เติมพื้นหลังขาวอัตโนมัติ)', ext: 'jpg', note: 'ขนาดเล็ก เหมาะกับภาพถ่ายและเอกสาร' },
  { mime: 'image/png', label: 'PNG (รักษาความคมชัด/โปร่งใส)', ext: 'png', note: 'รองรับพื้นหลังโปร่งใส' },
  { mime: 'image/webp', label: 'WEBP (ไฟล์เล็กที่สุดสำหรับเว็บ)', ext: 'webp', note: 'เหมาะกับเว็บไซต์และบล็อก' },
];

export default function ImageConverterTool() {
  const tool = getToolBySlug('image-converter')!;
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(90);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultPreview, setResultPreview] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (sourcePreview) URL.revokeObjectURL(sourcePreview);
    };
  }, [sourcePreview]);

  useEffect(() => {
    return () => {
      if (resultPreview) URL.revokeObjectURL(resultPreview);
    };
  }, [resultPreview]);

  const convertFile = async (file: File, format: TargetFormat, qual: number) => {
    setProcessing(true);
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;
      setDimensions({ width: loaded.width, height: loaded.height });

      const canvas = document.createElement('canvas');
      canvas.width = loaded.width;
      canvas.height = loaded.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับการวาด Canvas');

      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.drawImage(loaded.image, 0, 0);
      const blob = await canvasToBlob(canvas, format, format === 'image/png' ? undefined : qual / 100);
      const outUrl = URL.createObjectURL(blob);

      setResultBlob(blob);
      setResultPreview(outUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการแปลงไฟล์ภาพ');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
      setProcessing(false);
    }
  };

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    setSourceFile(file);
    setSourcePreview(preview);
    await convertFile(file, targetFormat, quality);
  };

  const handleFormatChange = async (nextFormat: TargetFormat) => {
    setTargetFormat(nextFormat);
    if (sourceFile) {
      await convertFile(sourceFile, nextFormat, quality);
    }
  };

  const handleQualityChange = async (nextQuality: number) => {
    setQuality(nextQuality);
    if (sourceFile && targetFormat !== 'image/png') {
      await convertFile(sourceFile, targetFormat, nextQuality);
    }
  };

  const ext = FORMAT_OPTIONS.find((f) => f.mime === targetFormat)?.ext ?? 'jpg';
  const outputFilename = sourceFile ? `${stripFileExtension(sourceFile.name)}.${ext}` : `converted.${ext}`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP, GIF"
          onFilesSelected={handleFilesSelected}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="target-format" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              รูปแบบไฟล์ปลายทาง
            </label>
            <select
              id="target-format"
              value={targetFormat}
              onChange={(e) => handleFormatChange(e.target.value as TargetFormat)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            >
              {FORMAT_OPTIONS.map((opt) => (
                <option key={opt.mime} value={opt.mime}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="convert-quality" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                คุณภาพภาพ (Quality)
              </label>
              <span className="text-xs font-mono-code tabular-nums text-slate-600 dark:text-slate-400">
                {targetFormat === 'image/png' ? 'Lossless (PNG)' : `${quality}%`}
              </span>
            </div>
            <input
              id="convert-quality"
              type="range"
              min={10}
              max={100}
              step={5}
              disabled={targetFormat === 'image/png'}
              value={quality}
              onChange={(e) => handleQualityChange(Number(e.target.value))}
              className="w-full accent-teal-600 disabled:opacity-40"
            />
          </div>
        </div>

        <ErrorBox message={error} />

        {processing && (
          <p className="text-sm text-teal-700 dark:text-teal-400 font-medium">กำลังแปลงไฟล์ภาพในเบราว์เซอร์...</p>
        )}

        {sourceFile && resultBlob && resultPreview && (
          <div className="space-y-4 border-t border-slate-200 dark:border-slate-800 pt-5">
            <BeforeAfterSize
              beforeBytes={sourceFile.size}
              afterBytes={resultBlob.size}
              label={dimensions ? `ความละเอียดภาพ: ${dimensions.width} × ${dimensions.height} px` : undefined}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">ภาพต้นฉบับ ({sourceFile.name})</p>
                {sourcePreview && (
                  <img
                    src={sourcePreview}
                    alt="ภาพต้นฉบับ"
                    className="max-h-64 w-full object-contain rounded-lg bg-slate-100 dark:bg-slate-950"
                  />
                )}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3">
                <p className="text-xs font-medium text-teal-700 dark:text-teal-400 mb-2">
                  ผลลัพธ์ ({outputFilename})
                </p>
                <img
                  src={resultPreview}
                  alt="ภาพผลลัพธ์หลังแปลง"
                  className="max-h-64 w-full object-contain rounded-lg bg-slate-100 dark:bg-slate-950"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3">
              <DownloadButton
                blob={resultBlob}
                filename={outputFilename}
                label={`ดาวน์โหลดไฟล์ .${ext.toUpperCase()}`}
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
