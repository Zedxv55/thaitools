import { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { generateUlid, generateUuidV4 } from '../../../utils/devUtils';

export default function UuidUlidGeneratorTool() {
  const tool = getToolBySlug('uuid-ulid-generator')!;
  const [kind, setKind] = useState<'uuid-v4' | 'ulid'>('uuid-v4');
  const [count, setCount] = useState(5);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [items, setItems] = useState<string[]>(() => Array.from({ length: 5 }, () => generateUuidV4()));

  const regenerate = (nextKind = kind, nextCount = count) => {
    const safeCount = Math.max(1, Math.min(200, nextCount));
    const list = Array.from({ length: safeCount }, () =>
      nextKind === 'uuid-v4' ? generateUuidV4() : generateUlid(),
    );
    setItems(list);
  };

  const formattedText = items
    .map((id) => {
      let s = noHyphens && kind === 'uuid-v4' ? id.replace(/-/g, '') : id;
      if (uppercase) s = s.toUpperCase();
      return s;
    })
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <div>
            <label htmlFor="id-kind" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ชนิดรหัส
            </label>
            <select
              id="id-kind"
              value={kind}
              onChange={(e) => {
                const k = e.target.value as 'uuid-v4' | 'ulid';
                setKind(k);
                regenerate(k, count);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
            >
              <option value="uuid-v4">UUID v4 (มาตรฐาน 128-bit)</option>
              <option value="ulid">ULID (เรียงตามเวลาได้ 26 ตัวอักษร)</option>
            </select>
          </div>

          <div>
            <label htmlFor="id-count" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              จำนวนที่ต้องการสร้าง (1–200)
            </label>
            <input
              id="id-count"
              type="number"
              min={1}
              max={200}
              value={count}
              onChange={(e) => {
                const next = Math.max(1, Math.min(200, Number(e.target.value) || 1));
                setCount(next);
                regenerate(kind, next);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
            />
          </div>

          <div className="flex flex-col justify-end gap-2">
            <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
              <input type="checkbox" checked={uppercase} onChange={(e) => setUppercase(e.target.checked)} className="accent-teal-600" />
              <span>ตัวพิมพ์ใหญ่ (UPPERCASE)</span>
            </label>
            {kind === 'uuid-v4' && (
              <label className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
                <input type="checkbox" checked={noHyphens} onChange={(e) => setNoHyphens(e.target.checked)} className="accent-teal-600" />
                <span>ตัดขีดกลาง (-) ออก</span>
              </label>
            )}
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => regenerate()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>สร้างชุดใหม่</span>
            </button>
          </div>
        </div>

        <ResultBox title={`รายการ ${kind === 'uuid-v4' ? 'UUID v4' : 'ULID'} (${items.length} รายการ)`} value={formattedText} mono />
      </div>
    </ToolLayout>
  );
}
