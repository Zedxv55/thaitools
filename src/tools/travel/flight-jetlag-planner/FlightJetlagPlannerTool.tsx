import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateJetlagPlan } from '../../../utils/travelUtils';

const TZ_CHOICES = [
  { label: 'กรุงเทพฯ / ไทย (UTC+7)', offset: 7 },
  { label: 'โตเกียว / โซล (UTC+9)', offset: 9 },
  { label: 'ซิดนีย์ (UTC+10)', offset: 10 },
  { label: 'ลอนดอน (UTC+0)', offset: 0 },
  { label: 'ปารีส / เยอรมนี (UTC+1)', offset: 1 },
  { label: 'นิวยอร์ก (UTC-5)', offset: -5 },
  { label: 'ลอสแอนเจลิส (UTC-8)', offset: -8 },
];

export default function FlightJetlagPlannerTool() {
  const tool = getToolBySlug('flight-jetlag-planner')!;
  const [originOffset, setOriginOffset] = useState(7);
  const [destOffset, setDestOffset] = useState(1);
  const [bedHour, setBedHour] = useState(23);

  const plan = useMemo(
    () =>
      calculateJetlagPlan({
        originUtcOffset: originOffset,
        destUtcOffset: destOffset,
        usualBedHour: bedHour,
      }),
    [originOffset, destOffset, bedHour],
  );

  const dirLabel =
    plan.direction === 'east'
      ? 'บินไปทางตะวันออก (ต้องนอนเร็วขึ้น)'
      : plan.direction === 'west'
        ? 'บินไปทางตะวันตก (ต้องนอนช้าลง)'
        : 'เขตเวลาเดียวกัน (ไม่เกิด Jet Lag)';

  const copySummary = [
    `ความต่างเวลา: ${plan.shortestShiftHours} ชม. (${dirLabel})`,
    `ระยะเวลาปรับตัวโดยประมาณ: ${plan.recoveryDays} วัน`,
    ...plan.schedule.map((s) => `${s.dayLabel}: เป้าหมายเข้านอน ${s.targetBedHour} — ${s.lightAdvice}`),
  ].join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="jl-origin" className="block text-sm font-medium mb-1">เขตเวลาต้นทาง</label>
            <select
              id="jl-origin"
              value={originOffset}
              onChange={(e) => setOriginOffset(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {TZ_CHOICES.map((z) => (
                <option key={z.label} value={z.offset}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="jl-dest" className="block text-sm font-medium mb-1">เขตเวลาปลายทาง</label>
            <select
              id="jl-dest"
              value={destOffset}
              onChange={(e) => setDestOffset(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {TZ_CHOICES.map((z) => (
                <option key={z.label} value={z.offset}>
                  {z.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="jl-bed" className="block text-sm font-medium mb-1">เวลาเข้านอนปกติ (0–23 น.)</label>
            <input
              id="jl-bed"
              type="number"
              min={0}
              max={23}
              value={bedHour}
              onChange={(e) => setBedHour(Math.max(0, Math.min(23, Number(e.target.value) || 0)))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ResultBox title="แผนปรับนาฬิกาชีวภาพ (Jet Lag Recovery Plan)" copyText={copySummary}>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">ส่วนต่างเวลา</p>
                <p className="text-lg font-bold">{plan.shortestShiftHours > 0 ? `+${plan.shortestShiftHours}` : plan.shortestShiftHours} ชม.</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">ทิศทางการปรับตัว</p>
                <p className="font-semibold text-teal-700 dark:text-teal-400">{dirLabel}</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">เวลาปรับตัวคาดการณ์</p>
                <p className="text-lg font-bold">{plan.recoveryDays} วัน</p>
              </div>
            </div>

            <div className="space-y-2">
              {plan.schedule.map((s) => (
                <div key={s.dayLabel} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{s.dayLabel}</span>
                    <span className="font-bold text-teal-700 dark:text-teal-400">เข้านอน {s.targetBedHour}</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">{s.lightAdvice}</p>
                </div>
              ))}
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
