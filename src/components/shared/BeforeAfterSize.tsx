import { formatBytes } from '../../utils/fileUtils';

interface BeforeAfterSizeProps {
  beforeBytes: number;
  afterBytes: number;
  label?: string;
}

export function BeforeAfterSize({ beforeBytes, afterBytes, label }: BeforeAfterSizeProps) {
  const diff = beforeBytes - afterBytes;
  const percent = beforeBytes > 0 ? Math.round((diff / beforeBytes) * 100) : 0;
  const reduced = diff >= 0;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 px-4 py-3">
      {label && <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{label}</p>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
        <div>
          <span className="text-slate-500 dark:text-slate-400">ขนาดเดิม: </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">{formatBytes(beforeBytes)}</span>
        </div>
        <span className="text-slate-400" aria-hidden="true">→</span>
        <div>
          <span className="text-slate-500 dark:text-slate-400">ขนาดใหม่: </span>
          <span className="font-semibold text-slate-900 dark:text-slate-100">{formatBytes(afterBytes)}</span>
        </div>
        <span className="text-slate-400" aria-hidden="true">·</span>
        <div
          className={
            reduced
              ? 'font-semibold text-emerald-700 dark:text-emerald-400'
              : 'font-semibold text-amber-700 dark:text-amber-400'
          }
        >
          {reduced ? `ลดลง ${percent}%` : `เพิ่มขึ้น ${Math.abs(percent)}%`}
        </div>
      </div>
    </div>
  );
}
