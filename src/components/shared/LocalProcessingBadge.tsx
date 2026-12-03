import { ShieldCheck } from 'lucide-react';

interface LocalProcessingBadgeProps {
  compact?: boolean;
}

export function LocalProcessingBadge({ compact = false }: LocalProcessingBadgeProps) {
  return (
    <div
      className={`inline-flex items-center gap-2 rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 ${
        compact ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm'
      }`}
    >
      <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
      <span className="font-medium">ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล</span>
    </div>
  );
}
