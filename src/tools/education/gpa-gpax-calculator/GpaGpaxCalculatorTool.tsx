import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateGpaAndGpax } from '../../../utils/educationUtils';

interface CourseRow {
  id: number;
  name: string;
  credits: number;
  gradePoint: number;
}

const GRADE_OPTIONS = [
  { label: 'A (4.0)', value: 4.0 },
  { label: 'B+ (3.5)', value: 3.5 },
  { label: 'B (3.0)', value: 3.0 },
  { label: 'C+ (2.5)', value: 2.5 },
  { label: 'C (2.0)', value: 2.0 },
  { label: 'D+ (1.5)', value: 1.5 },
  { label: 'D (1.0)', value: 1.0 },
  { label: 'F (0.0)', value: 0.0 },
];

export default function GpaGpaxCalculatorTool() {
  const tool = getToolBySlug('gpa-gpax-calculator')!;
  const [courses, setCourses] = useState<CourseRow[]>([
    { id: 1, name: 'คณิตศาสตร์พื้นฐาน', credits: 3, gradePoint: 4.0 },
    { id: 2, name: 'ภาษาอังกฤษเพื่อการสื่อสาร', credits: 3, gradePoint: 3.5 },
    { id: 3, name: 'การเขียนโปรแกรมเบื้องต้น', credits: 3, gradePoint: 3.0 },
    { id: 4, name: 'พลศึกษา / กิจกรรม', credits: 1, gradePoint: 4.0 },
  ]);
  const [useCumulative, setUseCumulative] = useState<boolean>(false);
  const [prevCredits, setPrevCredits] = useState<number>(30);
  const [prevGpax, setPrevGpax] = useState<number>(3.25);

  const result = calculateGpaAndGpax(
    courses,
    useCumulative ? prevCredits : 0,
    useCumulative ? prevGpax : 0,
  );

  const addCourse = () => {
    setCourses((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), name: `วิชาที่ ${prev.length + 1}`, credits: 3, gradePoint: 3.5 },
    ]);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              รายวิชาในภาคการศึกษานี้ ({courses.length} วิชา)
            </h3>
            <button
              type="button"
              onClick={addCourse}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>เพิ่มรายวิชา</span>
            </button>
          </div>

          <div className="space-y-2">
            {courses.map((row, idx) => (
              <div
                key={row.id}
                className="grid grid-cols-1 sm:grid-cols-[1fr_110px_130px_40px] gap-2 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-2.5"
              >
                <input
                  type="text"
                  aria-label={`ชื่อวิชาที่ ${idx + 1}`}
                  value={row.name}
                  onChange={(e) =>
                    setCourses((prev) =>
                      prev.map((c) => (c.id === row.id ? { ...c, name: e.target.value } : c)),
                    )
                  }
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
                />
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-slate-500 sm:hidden">หน่วยกิต:</span>
                  <input
                    type="number"
                    min={0.5}
                    max={12}
                    step={0.5}
                    aria-label={`หน่วยกิตวิชาที่ ${idx + 1}`}
                    value={row.credits}
                    onChange={(e) =>
                      setCourses((prev) =>
                        prev.map((c) =>
                          c.id === row.id ? { ...c, credits: Number(e.target.value) } : c,
                        ),
                      )
                    }
                    className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm tabular-nums"
                  />
                </div>
                <select
                  aria-label={`เกรดวิชาที่ ${idx + 1}`}
                  value={row.gradePoint}
                  onChange={(e) =>
                    setCourses((prev) =>
                      prev.map((c) =>
                        c.id === row.id ? { ...c, gradePoint: Number(e.target.value) } : c,
                      ),
                    )
                  }
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-sm"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.label} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={courses.length <= 1}
                  aria-label="ลบรายวิชา"
                  onClick={() => setCourses((prev) => prev.filter((c) => c.id !== row.id))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
          <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-200">
            <input
              type="checkbox"
              checked={useCumulative}
              onChange={(e) => setUseCumulative(e.target.checked)}
              className="accent-teal-600"
            />
            <span>คำนวณเกรดเฉลี่ยสะสมรวมเทอมก่อนหน้า (GPAX)</span>
          </label>

          {useCumulative && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  หน่วยกิตสะสมเทอมก่อนหน้า
                </label>
                <input
                  type="number"
                  min={0}
                  step={0.5}
                  value={prevCredits}
                  onChange={(e) => setPrevCredits(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  GPAX สะสมเดิม (0.00 – 4.00)
                </label>
                <input
                  type="number"
                  min={0}
                  max={4}
                  step={0.01}
                  value={prevGpax}
                  onChange={(e) => setPrevGpax(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        <ResultBox
          title="สรุปผลการเรียน (GPA / GPAX)"
          copyText={`GPA เทอมนี้: ${result.semesterGpa.toFixed(2)} (${result.semesterCredits} หน่วยกิต)${
            useCumulative
              ? ` | GPAX สะสมใหม่: ${result.cumulativeGpax.toFixed(2)} (${result.cumulativeCredits} หน่วยกิต)`
              : ''
          }`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
              <div className="text-xs text-slate-500">GPA ประจำภาคเรียน</div>
              <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums mt-1">
                {result.semesterGpa.toFixed(2)}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                {result.semesterCredits} หน่วยกิต · {result.semesterPoints.toFixed(2)} แต้มระดับคะแนน
              </div>
            </div>

            {useCumulative && (
              <>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
                  <div className="text-xs text-slate-500">GPAX สะสมใหม่</div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                    {result.cumulativeGpax.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    รวมทั้งหมด {result.cumulativeCredits} หน่วยกิต
                  </div>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-4">
                  <div className="text-xs text-slate-500">การเปลี่ยนแปลงเทียบเทอมก่อน</div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
                    {result.cumulativeGpax - prevGpax >= 0 ? '+' : ''}
                    {(result.cumulativeGpax - prevGpax).toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-500 mt-1">เทียบกับ {prevGpax.toFixed(2)}</div>
                </div>
              </>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
