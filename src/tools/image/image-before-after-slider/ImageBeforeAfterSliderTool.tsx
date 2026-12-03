import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { loadImageFromFile } from '../../../utils/fileUtils';

export default function ImageBeforeAfterSliderTool() {
  const tool = getToolBySlug('image-before-after-slider')!;
  const [beforeUrl, setBeforeUrl] = useState<string | null>(null);
  const [afterUrl, setAfterUrl] = useState<string | null>(null);
  const [beforeLabel, setBeforeLabel] = useState<string>('ก่อน (Before)');
  const [afterLabel, setAfterLabel] = useState<string>('หลัง (After)');
  const [splitPercent, setSplitPercent] = useState<number>(50);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (beforeUrl) URL.revokeObjectURL(beforeUrl);
      if (afterUrl) URL.revokeObjectURL(afterUrl);
    };
  }, [beforeUrl, afterUrl]);

  const loadSide = async (side: 'before' | 'after', files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    try {
      const loaded = await loadImageFromFile(file);
      if (side === 'before') {
        setBeforeUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return loaded.objectUrl;
        });
      } else {
        setAfterUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return loaded.objectUrl;
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถโหลดรูปภาพได้');
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FileDropzone
            accept="image/png,image/jpeg,image/webp"
            allowedExtensionsLabel="PNG, JPG, WebP"
            title="1. อัปโหลดภาพก่อน (Before)"
            onFilesSelected={(files) => loadSide('before', files)}
          />
          <FileDropzone
            accept="image/png,image/jpeg,image/webp"
            allowedExtensionsLabel="PNG, JPG, WebP"
            title="2. อัปโหลดภาพหลัง (After)"
            onFilesSelected={(files) => loadSide('after', files)}
          />
        </div>

        <ErrorBox message={error} />

        {beforeUrl && afterUrl && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ป้ายฝั่งซ้าย
                </label>
                <input
                  type="text"
                  value={beforeLabel}
                  onChange={(e) => setBeforeLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ป้ายฝั่งขวา
                </label>
                <input
                  type="text"
                  value={afterLabel}
                  onChange={(e) => setAfterLabel(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  ตำแหน่งเส้นแบ่ง ({splitPercent}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={splitPercent}
                  onChange={(e) => setSplitPercent(Number(e.target.value))}
                  className="w-full accent-teal-600 mt-1"
                />
              </div>
            </div>

            <div className="relative w-full max-w-4xl mx-auto overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950 select-none">
              <img src={afterUrl} alt={afterLabel} className="w-full h-auto block" />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
              >
                <img src={beforeUrl} alt={beforeLabel} className="w-full h-full object-cover block" />
              </div>

              <div
                className="absolute inset-y-0 w-0.5 bg-white shadow"
                style={{ left: `${splitPercent}%` }}
              >
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-white text-slate-900 shadow flex items-center justify-center text-xs font-bold">
                  ↔
                </div>
              </div>

              {beforeLabel && (
                <span className="absolute top-3 left-3 rounded-md bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white">
                  {beforeLabel}
                </span>
              )}
              {afterLabel && (
                <span className="absolute top-3 right-3 rounded-md bg-slate-900/75 px-2.5 py-1 text-xs font-medium text-white">
                  {afterLabel}
                </span>
              )}

              <input
                type="range"
                aria-label="เลื่อนเพื่อเปรียบเทียบภาพ"
                min={0}
                max={100}
                value={splitPercent}
                onChange={(e) => setSplitPercent(Number(e.target.value))}
                className="absolute inset-0 h-full w-full opacity-0 cursor-ew-resize"
              />
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
