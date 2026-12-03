import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ToolLayout } from '../../../components/shared';
import {
  ACTIVITY_MULTIPLIERS,
  calculateHealthMetrics,
  type ActivityLevel,
  type Gender,
} from '../../../utils/calculators';

const COLOR_STYLES = {
  blue: 'border-sky-200 dark:border-sky-900 bg-sky-50/70 dark:bg-sky-950/30 text-sky-800 dark:text-sky-300',
  green: 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300',
  amber: 'border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300',
  red: 'border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 text-rose-800 dark:text-rose-300',
} as const;

export default function BmiBmrTdeeCalculatorTool() {
  const tool = getToolBySlug('bmi-bmr-tdee-calculator')!;
  const [gender, setGender] = useState<Gender>('male');
  const [ageStr, setAgeStr] = useState<string>('28');
  const [weightStr, setWeightStr] = useState<string>('65');
  const [heightStr, setHeightStr] = useState<string>('172');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('light');

  const outcome = useMemo(() => {
    const age = Number(ageStr);
    const weightKg = Number(weightStr);
    const heightCm = Number(heightStr);
    if (!ageStr.trim() || !weightStr.trim() || !heightStr.trim()) {
      return { data: null, error: 'กรุณากรอกข้อมูลอายุ น้ำหนัก และส่วนสูงให้ครบถ้วน' };
    }
    try {
      return {
        data: calculateHealthMetrics({ age, weightKg, heightCm, gender, activityLevel }),
        error: null,
      };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง' };
    }
  }, [ageStr, weightStr, heightStr, gender, activityLevel]);

  const data = outcome.data;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">เพศ</span>
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`rounded-lg py-2 text-xs sm:text-sm font-medium transition-colors ${
                  gender === 'male'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                ชาย
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`rounded-lg py-2 text-xs sm:text-sm font-medium transition-colors ${
                  gender === 'female'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                หญิง
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="health-age" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              อายุ (ปี)
            </label>
            <input
              id="health-age"
              type="number"
              min={5}
              max={120}
              value={ageStr}
              onChange={(e) => setAgeStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="health-weight" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              น้ำหนัก (กิโลกรัม)
            </label>
            <input
              id="health-weight"
              type="number"
              min={10}
              max={350}
              step="0.5"
              value={weightStr}
              onChange={(e) => setWeightStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="health-height" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ส่วนสูง (เซนติเมตร)
            </label>
            <input
              id="health-height"
              type="number"
              min={50}
              max={260}
              step="0.5"
              value={heightStr}
              onChange={(e) => setHeightStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="activity-level" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            ระดับกิจกรรมและการออกกำลังกาย
          </label>
          <select
            id="activity-level"
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value as ActivityLevel)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white"
          >
            {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((key) => (
              <option key={key} value={key}>
                {ACTIVITY_MULTIPLIERS[key].label} — {ACTIVITY_MULTIPLIERS[key].desc}
              </option>
            ))}
          </select>
        </div>

        <ErrorBox message={outcome.error} />

        {data && (
          <div className="space-y-4">
            <div className={`rounded-xl border p-5 ${COLOR_STYLES[data.bmiColor]}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="text-xs font-medium opacity-80">ค่าดัชนีมวลกาย (BMI · เกณฑ์คนเอเชีย)</p>
                  <p className="text-3xl font-bold tabular-nums mt-1">
                    {data.bmi.toFixed(2)} <span className="text-lg font-semibold">· {data.bmiCategory}</span>
                  </p>
                </div>
                <p className="text-xs sm:text-sm tabular-nums">
                  น้ำหนักที่เหมาะสม: <strong>{data.idealWeightRange[0].toFixed(1)} – {data.idealWeightRange[1].toFixed(1)} กก.</strong>
                </p>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed">{data.bmiAdvice}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">BMR (เผาผลาญพื้นฐานขณะพัก)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {Math.round(data.bmr).toLocaleString('th-TH')} <span className="text-xs font-normal">kcal/วัน</span>
                </p>
              </div>

              <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 p-4">
                <p className="text-xs font-medium text-teal-800 dark:text-teal-300">TDEE (พลังงานที่ใช้จริงต่อวัน)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
                  {Math.round(data.tdee).toLocaleString('th-TH')} <span className="text-xs font-normal">kcal/วัน</span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">เป้าหมายลดน้ำหนัก (-500 kcal)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                  {data.loseWeightCalories.toLocaleString('th-TH')} <span className="text-xs font-normal">kcal/วัน</span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">เป้าหมายเพิ่มกล้ามเนื้อ (+350 kcal)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {data.gainWeightCalories.toLocaleString('th-TH')} <span className="text-xs font-normal">kcal/วัน</span>
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
