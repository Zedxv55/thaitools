import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateMetCalories, MET_ACTIVITIES } from '../../../utils/fitnessUtils';

export default function CaloriesBurnedMetCalculatorTool() {
  const tool = getToolBySlug('calories-burned-met-calculator')!;
  const [activityId, setActivityId] = useState<string>(MET_ACTIVITIES[1].id);
  const [weightKg, setWeightKg] = useState(65);
  const [minutes, setMinutes] = useState(45);

  const selected = useMemo(
    () => MET_ACTIVITIES.find((a) => a.id === activityId) ?? MET_ACTIVITIES[0],
    [activityId],
  );
  const kcal = useMemo(
    () => calculateMetCalories(weightKg, selected.met, minutes),
    [weightKg, selected.met, minutes],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="met-act" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ชนิดกีฬา / กิจกรรม
            </label>
            <select
              id="met-act"
              value={activityId}
              onChange={(e) => setActivityId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {MET_ACTIVITIES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label} ({a.met} MET)
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="met-w" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              น้ำหนักตัว (กก.)
            </label>
            <input
              id="met-w"
              type="number"
              min="25"
              max="220"
              value={weightKg}
              onChange={(e) => setWeightKg(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="met-min" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระยะเวลาที่ทำต่อเนื่อง (นาที)
            </label>
            <input
              id="met-min"
              type="number"
              min="1"
              max="480"
              value={minutes}
              onChange={(e) => setMinutes(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <ResultBox
          title="พลังงานที่เผาผลาญโดยประมาณ (ACSM MET Equation)"
          copyText={`${selected.label} ${minutes} นาที (นน. ${weightKg} กก.) ≈ ${kcal} kcal`}
        >
          <div className="space-y-1.5">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {kcal.toLocaleString()} kcal
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              ค่า MET = {selected.met} • สูตรอ้างอิง: MET × 3.5 × น้ำหนัก(กก.) ÷ 200 × นาที (เทียบเท่าข้าวสวย ~{(kcal / 130).toFixed(1)} ทัพพี)
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
