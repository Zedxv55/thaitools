import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateHrZones } from '../../../utils/fitnessUtils';

export default function HeartRateZonesCalculatorTool() {
  const tool = getToolBySlug('heart-rate-zones-calculator')!;
  const [age, setAge] = useState(30);
  const [restingHr, setRestingHr] = useState(62);

  const res = useMemo(() => calculateHrZones(age, restingHr), [age, restingHr]);
  const copySummary = `HRmax: ${res.maxHr} bpm | HRR: ${res.hrReserve} bpm\n` +
    res.zones.map((z) => `${z.name}: ${z.minBpm}–${z.maxBpm} bpm`).join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="hr-age" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              อายุ (ปี)
            </label>
            <input
              id="hr-age"
              type="number"
              min="10"
              max="100"
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="hr-rest" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ชีพจรขณะพัก (Resting HR, bpm)
            </label>
            <input
              id="hr-rest"
              type="number"
              min="35"
              max="120"
              value={restingHr}
              onChange={(e) => setRestingHr(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <ResultBox title="โซนอัตราการเต้นหัวใจทั้ง 5 ระดับ (สูตร Tanaka + Karvonen)" copyText={copySummary}>
          <div className="space-y-4">
            <div className="flex flex-wrap gap-6 text-sm">
              <div>
                <span className="text-slate-500 dark:text-slate-400">HRmax โดยประมาณ: </span>
                <strong className="text-lg text-teal-700 dark:text-teal-400 tabular-nums">{res.maxHr} bpm</strong>
              </div>
              <div>
                <span className="text-slate-500 dark:text-slate-400">Heart Rate Reserve: </span>
                <strong className="text-lg text-slate-900 dark:text-white tabular-nums">{res.hrReserve} bpm</strong>
              </div>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {res.zones.map((z) => (
                <div key={z.zone} className="p-3 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">{z.name}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">{z.benefit}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block font-mono font-bold text-sm px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-300 tabular-nums">
                      {z.minBpm} – {z.maxBpm} bpm
                    </span>
                    <div className="text-[11px] text-slate-400 mt-0.5">{z.minPct}–{z.maxPct}% HRR</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
