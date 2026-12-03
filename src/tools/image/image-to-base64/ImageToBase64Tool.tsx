import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { formatBytes } from '../../../utils/fileUtils';
import { parseImageBase64Input } from '../../../utils/imageDocUtils';

export default function ImageToBase64Tool() {
  const tool = getToolBySlug('image-to-base64')!;
  const [tab, setTab] = useState<'encode' | 'decode'>('encode');

  // Encode state
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [dataUrl, setDataUrl] = useState<string>('');
  const [rawBase64, setRawBase64] = useState<string>('');
  const [encodeError, setEncodeError] = useState<string | null>(null);

  // Decode state
  const [base64Input, setBase64Input] = useState<string>('');
  const [decodedUrl, setDecodedUrl] = useState<string>('');
  const [decodedMime, setDecodedMime] = useState<string>('image/png');
  const [decodedBlob, setDecodedBlob] = useState<Blob | null>(null);
  const [decodeError, setDecodeError] = useState<string | null>(null);

  const handleFile = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setSourceFile(file);
    setEncodeError(null);

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      setDataUrl(result);
      setRawBase64(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => {
      setEncodeError('ไม่สามารถอ่านไฟล์รูปภาพได้');
    };
    reader.readAsDataURL(file);
  };

  const handleDecode = () => {
    setDecodeError(null);
    setDecodedBlob(null);
    setDecodedUrl('');
    try {
      const parsed = parseImageBase64Input(base64Input);
      const b64Part = parsed.dataUrl.split(',')[1] ?? '';
      const binary = atob(b64Part);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: parsed.mimeType });
      setDecodedMime(parsed.mimeType);
      setDecodedUrl(parsed.dataUrl);
      setDecodedBlob(blob);
    } catch (err) {
      setDecodeError(err instanceof Error ? err.message : 'ไม่สามารถถอดรหัส Base64 เป็นรูปภาพได้');
    }
  };

  const extFromMime = decodedMime.split('/')[1]?.replace('jpeg', 'jpg') || 'png';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('encode')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'encode' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
          >
            รูปภาพ → Base64
          </button>
          <button
            type="button"
            onClick={() => setTab('decode')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${tab === 'decode' ? 'bg-teal-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'}`}
          >
            Base64 → รูปภาพ
          </button>
        </div>

        {tab === 'encode' ? (
          <div className="space-y-4">
            <FileDropzone
              accept="image/*,.png,.jpg,.jpeg,.webp,.svg,.gif"
              allowedExtensionsLabel="PNG, JPG, WEBP, SVG, GIF"
              onFilesSelected={handleFile}
            />
            <ErrorBox message={encodeError} />

            {dataUrl && sourceFile && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/40 p-3">
                  <img src={dataUrl} alt="ภาพตัวอย่าง" className="h-16 w-16 rounded object-contain bg-white" />
                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{sourceFile.name}</div>
                    <div>ขนาดไฟล์: {formatBytes(sourceFile.size)}</div>
                    <div>ความยาว Data URL: {dataUrl.length.toLocaleString('th-TH')} ตัวอักษร</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Data URL (พร้อมใช้ใน HTML/CSS)</span>
                    <CopyButton text={dataUrl} label="คัดลอก Data URL" />
                  </div>
                  <textarea readOnly value={dataUrl} rows={4} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs" />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Raw Base64</span>
                    <CopyButton text={rawBase64} label="คัดลอก Base64" />
                  </div>
                  <textarea readOnly value={rawBase64} rows={3} className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs" />
                </div>

                <div className="flex flex-wrap gap-2">
                  <CopyButton text={`<img src="${dataUrl}" alt="image" />`} label="คัดลอกแท็ก <img>" />
                  <CopyButton text={`background-image: url('${dataUrl}');`} label="คัดลอก CSS url()" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="b64-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                วางสตริง Base64 หรือ Data URL (data:image/...;base64,...)
              </label>
              <textarea
                id="b64-input"
                rows={5}
                value={base64Input}
                onChange={(e) => setBase64Input(e.target.value)}
                placeholder="data:image/png;base64,iVBORw0KGgo..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-xs"
              />
            </div>

            <button
              type="button"
              onClick={handleDecode}
              className="rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-medium text-white"
            >
              แปลงเป็นรูปภาพ
            </button>

            <ErrorBox message={decodeError} />

            {decodedUrl && decodedBlob && (
              <div className="space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-4">
                  <img src={decodedUrl} alt="ภาพที่ถอดรหัส" className="max-h-80 mx-auto rounded" />
                </div>
                <div className="flex justify-end">
                  <DownloadButton blob={decodedBlob} filename={`decoded-image.${extFromMime}`} label={`ดาวน์โหลดภาพ (.${extFromMime.toUpperCase()})`} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
