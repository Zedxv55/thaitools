import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { evaluateScientificExpression } from '../../../utils/educationUtils';

const BUTTON_ROWS = [
  ['sin(', 'cos(', 'tan(', '(', ')'],
  ['sqrt(', 'log(', 'ln(', '^', '!'],
  ['7', '8', '9', '÷', 'pi'],
  ['4', '5', '6', '×', 'e'],
  ['1', '2', '3', '-', '%'],
  ['0', '.', 'abs(', '+', '='],
];

export default function ScientificCalculatorTool() {
  const tool = getToolBySlug('scientific-calculator')!;
  const [expr, setExpr] = useState<string>('sin(30) + cos(60) + sqrt(144)');
  const [angleUnit, setAngleUnit] = useState<'deg' | 'rad'>('deg');
  const [history, setHistory] = useState<Array<{ expr: string; res: string }>>([]);

  let liveResult: string | null = null;
  let error: string | null = null;
  if (expr.trim()) {
    try {
      const val = evaluateScientificExpression(expr, angleUnit);
      liveResult = String(val);
    } catch (err) {
      error = err instanceof Error ? err.message : 'สมการไม่ถูกต้อง';
    }
  }

  const commitEval = () => {
    if (!expr.trim() || error || liveResult === null) return;
    setHistory((prev) => [{ expr, res: liveResult! }, ...prev].slice(0, 12));
  };

  const appendToken = (token: string) => {
    if (token === '=') {
      commitEval();
      return;
    }
    setExpr((prev) => prev + token);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-0.5">
              {(['deg', 'rad'] as const).map((unit) => (
                <button
                  key={unit}
                  type="button"
                  onClick={() => setAngleUnit(unit)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold uppercase ${
                    angleUnit === unit
                      ? 'bg-teal-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {unit === 'deg' ? 'DEG (องศา)' : 'RAD (เรเดียน)'}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setExpr((prev) => prev.slice(0, -1))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium"
              >
                ลบ 1 ตัว
              </button>
              <button
                type="button"
                onClick={() => setExpr('')}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1 text-xs font-medium text-rose-600"
              >
                ล้างหน้าจอ (C)
              </button>
            </div>
          </div>

          <input
            type="text"
            aria-label="ช่องพิมพ์นิพจน์คณิตศาสตร์"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commitEval();
            }}
            placeholder="พิมพ์สมการ เช่น 2*(3+4)^2 หรือ sin(45)"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 font-mono text-lg text-slate-900 dark:text-white"
          />

          <div className="flex items-center justify-between gap-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-4 py-3">
            <div>
              <span className="text-xs text-slate-500 block">ผลลัพธ์</span>
              <span className="font-mono text-2xl sm:text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                {liveResult ?? '—'}
              </span>
            </div>
            {liveResult !== null && <CopyButton text={liveResult} label="คัดลอกผลลัพธ์" />}
          </div>

          <ErrorBox message={error} />

          <div className="grid grid-cols-5 gap-2">
            {BUTTON_ROWS.flat().map((btn) => (
              <button
                key={btn}
                type="button"
                onClick={() => appendToken(btn)}
                className={`rounded-xl py-2.5 text-sm font-mono font-semibold transition-colors ${
                  btn === '='
                    ? 'bg-teal-600 hover:bg-teal-700 text-white'
                    : 'border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-500 text-slate-800 dark:text-slate-100'
                }`}
              >
                {btn}
              </button>
            ))}
          </div>
        </div>

        {history.length > 0 && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2">
            <h3 className="text-xs font-semibold text-slate-500">ประวัติการคำนวณล่าสุด</h3>
            <div className="space-y-1.5">
              {history.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setExpr(h.expr)}
                  className="flex w-full items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-900 px-3 py-2 text-left font-mono text-xs sm:text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <span className="text-slate-600 dark:text-slate-300 truncate">{h.expr}</span>
                  <span className="font-bold text-teal-700 dark:text-teal-400 shrink-0 ml-3">
                    = {h.res}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
