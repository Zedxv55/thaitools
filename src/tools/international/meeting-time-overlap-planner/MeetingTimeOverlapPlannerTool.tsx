import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { findMeetingOverlapSlots, WORLD_MEETING_CITIES } from '../../../utils/internationalUtils';

export default function MeetingTimeOverlapPlannerTool() {
  const tool = getToolBySlug('meeting-time-overlap-planner')!;
  const [selectedIds, setSelectedIds] = useState<string[]>(['bkk', 'tyo', 'lon']);
  const [workStart, setWorkStart] = useState(9);
  const [workEnd, setWorkEnd] = useState(18);

  const selectedCities = useMemo(
    () => WORLD_MEETING_CITIES.filter((c) => selectedIds.includes(c.id)),
    [selectedIds],
  );
  const slots = useMemo(
    () => findMeetingOverlapSlots(selectedCities, workStart, workEnd),
    [selectedCities, workStart, workEnd],
  );
  const bestSlots = slots.filter((s) => s.allInWorkHours);

  const toggleCity = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id],
    );
  };

  const copySummary =
    bestSlots.length === 0
      ? 'ไม่พบช่วงเวลาที่ทุกเมืองอยู่ในเวลางานพร้อมกัน'
      : bestSlots
          .map((s) => s.localTimes.map((t) => `${t.labelTh.split(' ')[0]} ${String(t.localHour).padStart(2, '0')}:00`).join(' | '))
          .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">เลือกเมืองของผู้เข้าร่วมประชุม (อย่างน้อย 2 เมือง)</span>
          <div className="flex flex-wrap gap-2">
            {WORLD_MEETING_CITIES.map((city) => {
              const active = selectedIds.includes(city.id);
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => toggleCity(city.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {city.labelTh}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-md">
          <div>
            <label htmlFor="ws-h" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เวลาเริ่มงานท้องถิ่น (ชม.)</label>
            <input id="ws-h" type="number" min="0" max="23" value={workStart} onChange={(e) => setWorkStart(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="we-h" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เวลาเลิกงานท้องถิ่น (ชม.)</label>
            <input id="we-h" type="number" min="0" max="23" value={workEnd} onChange={(e) => setWorkEnd(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox title={`ช่วงเวลาที่ตรงกันในเวลางาน (${bestSlots.length} ชั่วโมง)`} copyText={copySummary}>
          <div className="space-y-3">
            {bestSlots.length === 0 ? (
              <p className="text-sm text-amber-700 dark:text-amber-300">
                ไม่มีชั่วโมงที่ทุกเมืองอยู่ในกรอบ {workStart}:00–{workEnd}:00 พร้อมกัน ลองขยายช่วงเวลาทำงานด้านบน
              </p>
            ) : (
              <div className="space-y-1.5">
                {bestSlots.map((slot) => (
                  <div key={slot.utcHour} className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 px-3 py-2 flex flex-wrap items-center gap-3 text-xs">
                    <span className="font-mono font-bold text-emerald-800 dark:text-emerald-300">UTC {String(slot.utcHour).padStart(2, '0')}:00</span>
                    {slot.localTimes.map((t) => (
                      <span key={t.cityId} className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-emerald-200 dark:border-slate-700 font-mono text-slate-800 dark:text-slate-200">
                        {t.labelTh.split(' ')[0]} {String(t.localHour).padStart(2, '0')}:00
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
