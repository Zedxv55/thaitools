import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { RATES_METADATA, THAI_PUBLIC_HOLIDAYS_2026 } from '../../../utils/rates';
import { findLongWeekends2026 } from '../../../utils/travelUtils';

function formatThaiShortDate(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('th-TH', {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    weekday: 'short',
  });
}

export default function ThaiHolidaysLongWeekend2026Tool() {
  const tool = getToolBySlug('thai-holidays-long-weekend-2026')!;
  const [maxLeave, setMaxLeave] = useState(2);
  const [filterKind, setFilterKind] = useState<'all' | 'natural' | 'bridge'>('all');

  const windows = useMemo(() => findLongWeekends2026(maxLeave), [maxLeave]);
  const filtered = useMemo(
    () => (filterKind === 'all' ? windows : windows.filter((w) => w.kind === filterKind)),
    [windows, filterKind],
  );

  const summaryText = filtered
    .map(
      (w) =>
        `${formatThaiShortDate(w.startDate)} – ${formatThaiShortDate(w.endDate)} | หยุด ${w.totalDaysOff} วัน (${
          w.leaveDaysNeeded === 0 ? 'หยุดยาวธรรมชาติ' : `ลาเพิ่ม ${w.leaveDaysNeeded} วัน`
        })`,
    )
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="leave-days-range" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                จำนวนวันลาพักร้อนเสริมสูงสุด: <span className="font-bold text-teal-600">{maxLeave} วัน</span>
              </label>
              <input
                id="leave-days-range"
                type="range"
                min={0}
                max={3}
                step={1}
                value={maxLeave}
                onChange={(e) => setMaxLeave(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">รูปแบบช่วงวันหยุด</span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'all', label: `ทั้งหมด (${windows.length})` },
                    { id: 'natural', label: 'หยุดยาวธรรมชาติ' },
                    { id: 'bridge', label: 'ลาฟันหลอเพิ่มวันหยุด' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterKind(tab.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium border transition-colors ${
                      filterKind === tab.id
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            อ้างอิง: {RATES_METADATA.sources.holidays2026} ({THAI_PUBLIC_HOLIDAYS_2026.length} วันหยุดสำคัญ)
          </p>
        </div>

        <ResultBox title="แผนวันหยุดยาวประจำปี พ.ศ. 2569 (2026)" copyText={summaryText}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map((w) => (
              <div
                key={`${w.startDate}-${w.endDate}`}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    หยุดยาว {w.totalDaysOff} วันติดกัน
                  </span>
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                      w.leaveDaysNeeded === 0
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}
                  >
                    {w.leaveDaysNeeded === 0 ? 'ไม่ต้องลาเพิ่ม' : `ลาเพิ่ม ${w.leaveDaysNeeded} วัน`}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">
                  {formatThaiShortDate(w.startDate)} → {formatThaiShortDate(w.endDate)}
                </p>
                {w.leaveDates.length > 0 && (
                  <p className="text-xs text-amber-700 dark:text-amber-300">
                    วันแนะนำให้ลา: {w.leaveDates.map(formatThaiShortDate).join(', ')}
                  </p>
                )}
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ครอบคลุม: {w.holidaysIncluded.join(' · ')}
                </p>
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
