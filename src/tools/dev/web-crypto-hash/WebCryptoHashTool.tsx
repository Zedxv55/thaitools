import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';

const ALGOS = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'] as const;

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function WebCryptoHashTool() {
  const tool = getToolBySlug('web-crypto-hash')!;
  const [text, setText] = useState('ThaiTools 2026');
  const [fileName, setFileName] = useState<string | null>(null);
  const [hashes, setHashes] = useState<Record<string, string>>({});
  const [uppercase, setUppercase] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const computeHashes = async (data: BufferSource) => {
    try {
      setError(null);
      const entries = await Promise.all(
        ALGOS.map(async (alg) => {
          const digest = await crypto.subtle.digest(alg, data);
          return [alg, bufferToHex(digest)] as const;
        }),
      );
      setHashes(Object.fromEntries(entries));
    } catch {
      setError('เบราว์เซอร์นี้ไม่รองรับ Web Crypto API ในบริบทปัจจุบัน');
    }
  };

  useEffect(() => {
    if (fileName) return;
    const encoded = new TextEncoder().encode(text);
    void computeHashes(encoded);
  }, [text, fileName]);

  const handleFiles = async (files: File[]) => {
    const f = files[0];
    if (!f) return;
    setFileName(f.name);
    const buf = await f.arrayBuffer();
    await computeHashes(buf);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            {fileName ? (
              <>
                <span>กำลังคำนวณ Hash จากไฟล์: <strong>{fileName}</strong></span>
                <button
                  type="button"
                  onClick={() => setFileName(null)}
                  className="text-teal-600 hover:underline font-medium"
                >
                  (กลับไปโหมดข้อความ)
                </button>
              </>
            ) : (
              <span>โหมดข้อความ (อัปโหลดไฟล์ด้านล่างเพื่อตรวจ Checksum ไฟล์ได้)</span>
            )}
          </div>
          <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-teal-600" />
            <span>แสดงอักษรตัวพิมพ์ใหญ่ (UPPERCASE)</span>
          </label>
        </div>

        {!fileName && (
          <div>
            <label htmlFor="hash-text-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              ข้อความที่ต้องการสร้างค่า Hash (Web Crypto API)
            </label>
            <textarea
              id="hash-text-input"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="พิมพ์ข้อความที่นี่..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>
        )}

        <FileDropzone
          accept="*/*"
          maxSizeBytes={150 * 1024 * 1024}
          allowedExtensionsLabel="ไฟล์ทุกประเภท (สูงสุด 150 MB)"
          title="หรือลากไฟล์มาวางเพื่อตรวจสอบค่า SHA-256 / SHA-512 Checksum"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={error} />

        <div className="space-y-3">
          {ALGOS.map((alg) => {
            const val = hashes[alg] ? (uppercase ? hashes[alg].toUpperCase() : hashes[alg]) : '';
            return (
              <div
                key={alg}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">{alg}</p>
                  <p className="mt-1 font-mono-code text-xs sm:text-sm text-slate-900 dark:text-slate-100 break-all">
                    {val || '—'}
                  </p>
                </div>
                <CopyButton text={val} size="sm" disabled={!val} />
              </div>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
