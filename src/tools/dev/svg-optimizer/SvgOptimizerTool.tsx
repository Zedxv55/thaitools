import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { optimizeSvgCode } from '../../../utils/seoWebUtils';

const SAMPLE_SVG = `<?xml version="1.0" encoding="UTF-8"?>
<!-- Exported Icon -->
<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" viewBox="0 0 64 64" width="64" height="64">
  <metadata>Author: Designer</metadata>
  <rect x="4" y="4" width="56" height="56" rx="14" fill="#0D9488" />
  <circle cx="32" cy="32" r="14" fill="#FFFFFF" />
</svg>`;

export default function SvgOptimizerTool() {
  const tool = getToolBySlug('svg-optimizer')!;
  const [svgInput, setSvgInput] = useState(SAMPLE_SVG);
  const [error, setError] = useState<string | null>(null);

  const optimized = useMemo(() => optimizeSvgCode(svgInput), [svgInput]);
  const rawBytes = new TextEncoder().encode(svgInput).length;
  const optBytes = new TextEncoder().encode(optimized).length;
  const savedPct = rawBytes > 0 ? Math.max(0, ((rawBytes - optBytes) / rawBytes) * 100) : 0;

  const blob = useMemo(
    () => (optimized ? new Blob([optimized], { type: 'image/svg+xml;charset=utf-8' }) : null),
    [optimized],
  );

  const handleFiles = async (files: File[]) => {
    setError(null);
    const f = files[0];
    if (!f) return;
    try {
      setSvgInput(await f.text());
    } catch {
      setError('ไม่สามารถอ่านไฟล์ SVG ได้');
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          accept=".svg,image/svg+xml"
          allowedExtensionsLabel="SVG"
          title="ลากไฟล์ .svg มาวางที่นี่ หรือวางโค้ด SVG ด้านล่าง"
          onFilesSelected={handleFiles}
        />

        <ErrorBox message={error} />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          <span>
            ขนาดเดิม {rawBytes.toLocaleString('th-TH')} B →{' '}
            <strong className="text-teal-700 dark:text-teal-400">{optBytes.toLocaleString('th-TH')} B</strong>
          </span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">ประหยัด {savedPct.toFixed(1)}%</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div>
            <label htmlFor="svg-opt-input" className="block text-sm font-medium mb-2">
              โค้ด SVG ต้นฉบับ
            </label>
            <textarea
              id="svg-opt-input"
              rows={9}
              value={svgInput}
              onChange={(e) => setSvgInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm"
            />
          </div>

          <ResultBox
            title="โค้ด SVG ที่ลดขนาดแล้ว"
            value={optimized}
            mono
            className="h-full"
            actions={<DownloadButton blob={blob} filename="optimized.svg" label="ดาวน์โหลด .svg" />}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
