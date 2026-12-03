import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { loadImageFromFile } from '../../../utils/fileUtils';
import {
  calculateDpiAndPrintSize,
  calculateRequiredPixelsForPrint,
} from '../../../utils/mediaUtils';

const PAPER_PRESETS = [
  { label: 'รูปจัมโบ้ 4×6 นิ้ว (10.16×15.24 ซม.)', wCm: 10.16, hCm: 15.24, dpi: 300 },
  { label: 'กระดาษ A4 (21.0×29.7 ซม.)', wCm: 21.0, hCm: 29.7, dpi: 300 },
  { label: 'กระดาษ A3 (29.7×42.0 ซม.)', wCm: 29.7, hCm: 42.0, dpi: 300 },
  { label: 'รูปติดบัตร 1.5 นิ้ว (3×4 ซม.)', wCm: 3.0, hCm: 4.0, dpi: 300 },
  { label: 'ป้ายไวนิล 1×2 เมตร (72 DPI)', wCm: 100, hCm: 200, dpi: 72 },
];

export default function DpiPrintSizeCalculatorTool() {
  const tool = getToolBySlug('dpi-print-size-calculator')!;
  const [mode, setMode] = useState<'px-to-print' | 'print-to-px'>('px-to-print');

  const [widthPx, setWidthPx] = useState<number>(2480);
  const [heightPx, setHeightPx] = useState<number>(3508);
  const [dpi, setDpi] = useState<number>(300);

  const [printWidthCm, setPrintWidthCm] = useState<number>(21);
  const [printHeightCm, setPrintHeightCm] = useState<number>(29.7);
  const [targetDpi, setTargetDpi] = useState<number>(300);
  const [error, setError] = useState<string | null>(null);

  const handleUploadReadPixels = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      setWidthPx(loaded.width);
      setHeightPx(loaded.height);
      setMode('px-to-print');
      URL.revokeObjectURL(loaded.objectUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถอ่านขนาดรูปภาพได้');
    }
  };

  const printInfo = calculateDpiAndPrintSize({ widthPx, heightPx, dpi });
  const requiredPx = calculateRequiredPixelsForPrint(printWidthCm, printHeightCm, targetDpi);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('px-to-print')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'px-to-print'
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            จากพิกเซล (px) → ขนาดพิมพ์จริง
          </button>
          <button
            type="button"
            onClick={() => setMode('print-to-px')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'print-to-px'
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
            }`}
          >
            จากขนาดพิมพ์ (ซม.) → พิกเซลที่ต้องใช้
          </button>
        </div>

        {mode === 'px-to-print' ? (
          <div className="space-y-5">
            <FileDropzone
              accept="image/png,image/jpeg,image/webp"
              allowedExtensionsLabel="PNG, JPG, WebP (ไม่บังคับ - เพื่อดึงค่า px อัตโนมัติ)"
              title="หรือเลือกไฟล์ภาพเพื่ออ่านขนาดพิกเซลอัตโนมัติ"
              onFilesSelected={handleUploadReadPixels}
            />
            <ErrorBox message={error} />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความกว้าง (Pixels)
                </label>
                <input
                  type="number"
                  min={1}
                  value={widthPx}
                  onChange={(e) => setWidthPx(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความสูง (Pixels)
                </label>
                <input
                  type="number"
                  min={1}
                  value={heightPx}
                  onChange={(e) => setHeightPx(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ความละเอียดพิมพ์ (DPI)
                </label>
                <select
                  value={dpi}
                  onChange={(e) => setDpi(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value={300}>300 DPI (ภาพถ่าย / สิ่งพิมพ์คมชัด)</option>
                  <option value={150}>150 DPI (โปสเตอร์ / เอกสารทั่วไป)</option>
                  <option value={100}>100 DPI (ป้ายขนาดกลาง)</option>
                  <option value={72}>72 DPI (หน้าจอ / ป้ายไวนิลใหญ่)</option>
                </select>
              </div>
            </div>

            <ResultBox
              title="ขนาดพิมพ์จริงและคุณภาพความคมชัด"
              copyText={`${printInfo.widthCm} x ${printInfo.heightCm} ซม. (${printInfo.widthInches} x ${printInfo.heightInches} นิ้ว) ที่ ${dpi} DPI`}
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">ขนาดเป็นเซนติเมตร</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {printInfo.widthCm} × {printInfo.heightCm} ซม.
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">ขนาดเป็นนิ้ว</div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {printInfo.widthInches} × {printInfo.heightInches} นิ้ว
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <div className="text-xs text-slate-500">ความละเอียดภาพ</div>
                  <div className="text-xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-0.5">
                    {printInfo.megapixels} MP
                  </div>
                </div>
              </div>
              <p className="mt-3 text-sm font-medium text-slate-700 dark:text-slate-300">
                ระดับคุณภาพ: {printInfo.qualityLabel}
              </p>
            </ResultBox>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              {PAPER_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => {
                    setPrintWidthCm(p.wCm);
                    setPrintHeightCm(p.hCm);
                    setTargetDpi(p.dpi);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-1.5 text-xs font-medium hover:border-teal-500"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  กว้าง (เซนติเมตร)
                </label>
                <input
                  type="number"
                  min={0.5}
                  step="0.1"
                  value={printWidthCm}
                  onChange={(e) => setPrintWidthCm(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  สูง (เซนติเมตร)
                </label>
                <input
                  type="number"
                  min={0.5}
                  step="0.1"
                  value={printHeightCm}
                  onChange={(e) => setPrintHeightCm(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  DPI เป้าหมาย
                </label>
                <input
                  type="number"
                  min={36}
                  max={600}
                  value={targetDpi}
                  onChange={(e) => setTargetDpi(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>

            <ResultBox
              title="ขนาดพิกเซลที่แนะนำในการตั้งค่า Canvas / Export"
              copyText={`${requiredPx.widthPx} x ${requiredPx.heightPx} px (${targetDpi} DPI)`}
            >
              <div className="flex flex-wrap items-baseline gap-4">
                <span className="text-2xl sm:text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                  {requiredPx.widthPx.toLocaleString('th-TH')} × {requiredPx.heightPx.toLocaleString('th-TH')} px
                </span>
                <span className="text-sm text-slate-500 dark:text-slate-400">
                  ({requiredPx.megapixels} Megapixels ที่ {targetDpi} DPI)
                </span>
              </div>
            </ResultBox>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
