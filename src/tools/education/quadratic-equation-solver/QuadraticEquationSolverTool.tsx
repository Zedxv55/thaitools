import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { solveQuadratic } from '../../../utils/educationUtils';

export default function QuadraticEquationSolverTool() {
  const tool = getToolBySlug('quadratic-equation-solver')!;
  const [a, setA] = useState<number>(1);
  const [b, setB] = useState<number>(-5);
  const [c, setC] = useState<number>(6);

  let solution = null;
  let error: string | null = null;
  try {
    solution = solveQuadratic(a, b, c);
  } catch (err) {
    error = err instanceof Error ? err.message : 'สมการไม่ถูกต้อง';
  }

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
          {[
            { label: 'สัมประสิทธิ์ a (หน้า x²)', val: a, setter: setA },
            { label: 'สัมประสิทธิ์ b (หน้า x)', val: b, setter: setB },
            { label: 'ค่าคงที่ c', val: c, setter: setC },
          ].map((item) => (
            <div key={item.label}>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {item.label}
              </label>
              <input
                type="number"
                step="any"
                value={item.val}
                onChange={(e) => item.setter(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 font-mono text-base tabular-nums"
              />
            </div>
          ))}
        </div>

        <ErrorBox message={error} />

        {solution && (
          <ResultBox
            title={`คำตอบของสมการ (${a})x² + (${b})x + (${c}) = 0`}
            copyText={solution.rootsText.join(', ')}
          >
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                {solution.rootsText.map((root, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 px-4 py-2.5 font-mono text-lg font-bold text-teal-800 dark:text-teal-300"
                  >
                    {root}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                  <span className="text-xs text-slate-500 block">ค่า Discriminant (Δ = b² - 4ac)</span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white">
                    {solution.discriminant}
                  </span>
                </div>
                {solution.vertex && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-3">
                    <span className="text-xs text-slate-500 block">จุดยอดพาราโบลา (Vertex)</span>
                    <span className="font-mono font-semibold text-slate-900 dark:text-white">
                      ({solution.vertex.x}, {solution.vertex.y})
                    </span>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-1.5">
                <h4 className="text-xs font-semibold text-slate-500 uppercase">วิธีทำทีละขั้นตอน</h4>
                {solution.steps.map((step, i) => (
                  <p key={i} className="font-mono text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                    {i + 1}. {step}
                  </p>
                ))}
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
