import { useEffect, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import type { Change } from 'diff';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';

type DiffMode = 'words' | 'lines';

export default function TextDiffTool() {
  const tool = getToolBySlug('text-diff')!;
  const [original, setOriginal] = useState<string>('สัญญาเช่าฉบับที่ 1\nค่าเช่าเดือนละ 12,000 บาท\nชำระภายในวันที่ 5 ของทุกเดือน');
  const [modified, setModified] = useState<string>('สัญญาเช่าฉบับที่ 2\nค่าเช่าเดือนละ 13,500 บาท\nชำระภายในวันที่ 5 ของทุกเดือน\nรวมค่าส่วนกลางแล้ว');
  const [mode, setMode] = useState<DiffMode>('words');
  const [ignoreCase, setIgnoreCase] = useState<boolean>(false);
  const [changes, setChanges] = useState<Change[]>([]);

  useEffect(() => {
    let cancelled = false;
    const compute = async () => {
      const diffLib = await import('diff');
      if (cancelled) return;
      const result =
        mode === 'lines'
          ? diffLib.diffLines(
              ignoreCase ? original.toLowerCase() : original,
              ignoreCase ? modified.toLowerCase() : modified,
            )
          : diffLib.diffWordsWithSpace(original, modified, { ignoreCase });
      setChanges(result);
    };
    void compute();
    return () => {
      cancelled = true;
    };
  }, [original, modified, mode, ignoreCase]);

  const addedCount = changes.filter((c) => c.added).length;
  const removedCount = changes.filter((c) => c.removed).length;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">โหมดเทียบ:</span>
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setMode('words')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  mode === 'words'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                ระดับคำ (Word)
              </button>
              <button
                type="button"
                onClick={() => setMode('lines')}
                className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                  mode === 'lines'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                ระดับบรรทัด (Line)
              </button>
            </div>

            <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 ml-2 cursor-pointer">
              <input
                type="checkbox"
                checked={ignoreCase}
                onChange={(e) => setIgnoreCase(e.target.checked)}
                className="rounded accent-teal-600"
              />
              <span>ไม่สนใจตัวพิมพ์ใหญ่-เล็ก</span>
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              const temp = original;
              setOriginal(modified);
              setModified(temp);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>สลับฝั่งซ้าย-ขวา</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="diff-original" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ข้อความต้นฉบับ (Original)
            </label>
            <textarea
              id="diff-original"
              rows={7}
              value={original}
              onChange={(e) => setOriginal(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm font-mono-code text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <div>
            <label htmlFor="diff-modified" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ข้อความฉบับใหม่ (Modified)
            </label>
            <textarea
              id="diff-modified"
              rows={7}
              value={modified}
              onChange={(e) => setModified(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm font-mono-code text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>
        </div>

        {/* Result */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">ผลการเปรียบเทียบความแตกต่าง</h3>
            <div className="flex items-center gap-3 text-xs tabular-nums">
              <span className="text-emerald-700 dark:text-emerald-400 font-medium">
                + เพิ่ม {addedCount} จุด
              </span>
              <span className="text-rose-700 dark:text-rose-400 font-medium">
                − ลบ {removedCount} จุด
              </span>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-sm font-mono-code leading-relaxed whitespace-pre-wrap break-words">
            {changes.length === 0 ? (
              <span className="text-slate-400">ไม่มีข้อความให้เปรียบเทียบ</span>
            ) : (
              changes.map((part, idx) => {
                if (part.added) {
                  return (
                    <ins
                      key={idx}
                      className="bg-emerald-100 dark:bg-emerald-950/70 text-emerald-900 dark:text-emerald-200 no-underline rounded px-0.5"
                    >
                      {part.value}
                    </ins>
                  );
                }
                if (part.removed) {
                  return (
                    <del
                      key={idx}
                      className="bg-rose-100 dark:bg-rose-950/70 text-rose-900 dark:text-rose-200 line-through rounded px-0.5"
                    >
                      {part.value}
                    </del>
                  );
                }
                return <span key={idx}>{part.value}</span>;
              })
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
