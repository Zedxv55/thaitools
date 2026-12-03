import { AlertTriangle } from 'lucide-react';
import { RATES_METADATA } from '../../utils/rates';

export function MedicalDisclaimer({ source }: { source: string }) {
  return (
    <div
      role="note"
      className="rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/90 dark:bg-amber-950/30 p-3.5 text-xs leading-relaxed text-amber-950 dark:text-amber-200 flex items-start gap-2.5"
    >
      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-400" aria-hidden="true" />
      <div className="space-y-1">
        <p className="font-semibold">{RATES_METADATA.medicalDisclaimer}</p>
        <p className="text-[11px] opacity-90">
          แหล่งอ้างอิงสูตร: {source} (ข้อมูลอ้างอิงอัปเดต {RATES_METADATA.updatedAt})
        </p>
      </div>
    </div>
  );
}
