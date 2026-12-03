import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateRunningPaceAndPredictions } from '../../../utils/fitnessUtils';

function formatMinSec(totalMins: number): string {
  const m = Math.floor(totalMins);
  const s = Math.round((totalMins - m) * 60);
  if (s === 60) return `${m + 1}:00`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatHourMinSec(totalMins: number): string {
  const totalSec = Math.round(totalMins * 60);
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export default function RunningPaceRacePredictorTool() {
  const tool = getToolBySlug('running-pace-race-predictor')!;
  const [distanceKm, setDistanceKm] = useState(10);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(55);
  const [seconds, setSeconds] = useState(0);

  const totalMins = Math.max(0.5, hours * 60 + minutes + seconds / 60);
  const res = useMemo(() => calculateRunningPaceAndPredictions(distanceKm, totalMins), [distanceKm, totalMins]);

  const paceStr = formatMinSec(res.paceMinPerKm);
  const copyText = `ระยะทาง ${distanceKm} กม. เวลา ${formatHourMinSec(totalMins)} → Pace ${paceStr} นาที/กม. (${res.speedKmh} กม./ชม.)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="run-dist" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระยะทาง (กม.)
            </label>
            <input
              id="run-dist"
              type="number"
              min="0.4"
              max="200"
              step="0.1"
              value={distanceKm}
              onChange={(e) => setDistanceKm(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="run-h" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ชั่วโมง
            </label>
            <input
              id="run-h"
              type="number"
              min="0"
              max="24"
              value={hours}
              onChange={(e) => setHours(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="run-m" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              นาที
            </label>
            <input
              id="run-m"
              type="number"
              min="0"
              max="59"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="run-s" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              วินาที
            </label>
            <input
              id="run-s"
              type="number"
              min="0"
              max="59"
              value={seconds}
              onChange={(e) => setSeconds(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: '5K ใน 27:30', d: 5, h: 0, m: 27, s: 30 },
            { label: '10K ใน 55:00', d: 10, h: 0, m: 55, s: 0 },
            { label: 'Half 21.1K ใน 2:05:00', d: 21.0975, h: 2, m: 5, s: 0 },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setDistanceKm(p.d);
                setHours(p.h);
                setMinutes(p.m);
                setSeconds(p.s);
              }}
              className="px-2.5 py-1 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300"
            >
              {p.label}
            </button>
          ))}
        </div>
        <ResultBox title="เพซการวิ่ง & พยากรณ์เวลาเข้าเส้นชัยระยะอื่น (สูตร Peter Riegel)" copyText={copyText}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
                <div className="text-xs text-teal-800 dark:text-teal-300">Pace เฉลี่ย</div>
                <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{paceStr} /กม.</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">ความเร็วเฉลี่ย (Speed)</div>
                <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums">{res.speedKmh} กม./ชม.</div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {res.predictions.map((pred) => (
                <div key={pred.label} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 bg-white dark:bg-slate-900">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{pred.label}</div>
                  <div className="font-mono text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                    {formatHourMinSec(pred.predictedMinutes)}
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
