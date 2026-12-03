import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { loadImageFromFile } from '../../../utils/fileUtils';
import { DEFAULT_ASCII_CHARSET, pixelsToAscii } from '../../../utils/mediaUtils';

const CHARSETS = [
  { id: 'standard', label: 'มาตรฐาน (@%#*+=-:. )', value: DEFAULT_ASCII_CHARSET },
  { id: 'dense', label: 'ละเอียดสูง ($@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. )', value: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/|()1{}[]?-_+~<>i!lI;:,"^\'. ' },
  { id: 'blocks', label: 'บล็อกเข้ม (█▓▒░ )', value: '█▓▒░ ' },
];

export default function ImageToAsciiArtTool() {
  const tool = getToolBySlug('image-to-ascii-art')!;
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [columns, setColumns] = useState<number>(80);
  const [charsetId, setCharsetId] = useState<string>('standard');
  const [invert, setInvert] = useState<boolean>(false);
  const [asciiArt, setAsciiArt] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setLoadedImg(loaded.image);
      window.setTimeout(() => URL.revokeObjectURL(loaded.objectUrl), 5000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  useEffect(() => {
    if (!loadedImg) return;
    const width = Math.max(20, Math.min(180, columns));
    // Characters are ~2x taller than wide, so multiply aspect height by 0.5
    const height = Math.max(10, Math.round((loadedImg.naturalHeight / loadedImg.naturalWidth) * width * 0.5));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(loadedImg, 0, 0, width, height);
    const data = ctx.getImageData(0, 0, width, height).data;
    const charset = CHARSETS.find((c) => c.id === charsetId)?.value ?? DEFAULT_ASCII_CHARSET;
    setAsciiArt(pixelsToAscii(data, width, height, charset, invert));
  }, [loadedImg, columns, charsetId, invert]);

  const txtBlob = asciiArt ? new Blob([asciiArt], { type: 'text/plain;charset=utf-8' }) : null;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/png,image/jpeg,image/webp"
          allowedExtensionsLabel="PNG, JPG, WebP"
          title="อัปโหลดภาพถ่ายหรือโลโก้เพื่อแปลงเป็น ASCII Art"
          onFilesSelected={handleFile}
        />

        <ErrorBox message={error} />

        {loadedImg && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความกว้างตัวอักษร ({columns} คอลัมน์)
                </label>
                <input
                  type="range"
                  min={30}
                  max={150}
                  step={5}
                  value={columns}
                  onChange={(e) => setColumns(Number(e.target.value))}
                  className="w-full accent-teal-600 mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ชุดอักขระ
                </label>
                <select
                  value={charsetId}
                  onChange={(e) => setCharsetId(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  {CHARSETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end pb-1">
                <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={invert}
                    onChange={(e) => setInvert(e.target.checked)}
                    className="accent-teal-600"
                  />
                  <span>สลับโทนสีสว่าง-มืด (เหมาะกับพื้นหลังดำ)</span>
                </label>
              </div>
            </div>

            {asciiArt && (
              <ResultBox
                title="ผลลัพธ์ ASCII Art"
                copyText={asciiArt}
                actions={<DownloadButton blob={txtBlob} filename="ascii-art.txt" label="ดาวน์โหลด .TXT" variant="secondary" />}
              >
                <pre className="font-mono text-[9px] sm:text-[10px] leading-[1.05] tracking-normal overflow-x-auto bg-slate-950 text-slate-100 p-4 rounded-lg select-all">
                  {asciiArt}
                </pre>
              </ResultBox>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
