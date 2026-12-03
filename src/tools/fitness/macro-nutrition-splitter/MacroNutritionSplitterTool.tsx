import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateMacroSplit } from '../../../utils/fitnessUtils';

export default function MacroNutritionSplitterTool() {
  const tool = getToolBySlug('macro-nutrition-splitter')!;
  const [calories, setCalories] = useState(2000);
  const [goal, setGoal] = useState<'fat-loss' | 'maintenance' | 'muscle-gain'>('fat-loss');

  const res = useMemo(() => calculateMacroSplit(calories, goal), [calories, goal]);
  const copyText = `เป้าหมาย ${calories} kcal/วัน → โปรตีน ${res.proteinG}g (${res.ratios.proteinPct}%) / คาร์บ ${res.carbsG}g (${res.ratios.carbsPct}%) / ไขมัน ${res.fatG}g (${res.ratios.fatPct}%)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="macro-kcal" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              พลังงานเป้าหมายต่อวัน (kcal)
            </label>
            <input
              id="macro-kcal"
              type="number"
              min="800"
              max="6000"
              step="50"
              value={calories}
              onChange={(e) => setCalories(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="macro-goal" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เป้าหมายรูปร่างและโภชนาการ
            </label>
            <select
              id="macro-goal"
              value={goal}
              onChange={(e) => setGoal(e.target.value as 'fat-loss' | 'maintenance' | 'muscle-gain')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="fat-loss">ลดไขมัน / รักษามวลกล้าม (35P / 35C / 30F)</option>
              <option value="maintenance">รักษาน้ำหนักสมดุล (25P / 45C / 30F)</option>
              <option value="muscle-gain">เพิ่มกล้ามเนื้อ / Bulk (30P / 45C / 25F)</option>
            </select>
          </div>
        </div>
        <ResultBox title="สัดส่วนสารอาหารหลักต่อวัน (Macronutrients)" copyText={copyText}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 p-3.5">
              <div className="text-xs text-rose-700 dark:text-rose-300">โปรตีน ({res.ratios.proteinPct}%)</div>
              <div className="text-2xl font-bold text-rose-800 dark:text-rose-200 tabular-nums">{res.proteinG} กรัม/วัน</div>
              <div className="text-xs text-rose-600 dark:text-rose-400">{res.proteinG * 4} kcal</div>
            </div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 p-3.5">
              <div className="text-xs text-amber-700 dark:text-amber-300">คาร์โบไฮเดรต ({res.ratios.carbsPct}%)</div>
              <div className="text-2xl font-bold text-amber-800 dark:text-amber-200 tabular-nums">{res.carbsG} กรัม/วัน</div>
              <div className="text-xs text-amber-600 dark:text-amber-400">{res.carbsG * 4} kcal</div>
            </div>
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3.5">
              <div className="text-xs text-emerald-700 dark:text-emerald-300">ไขมันดี ({res.ratios.fatPct}%)</div>
              <div className="text-2xl font-bold text-emerald-800 dark:text-emerald-200 tabular-nums">{res.fatG} กรัม/วัน</div>
              <div className="text-xs text-emerald-600 dark:text-emerald-400">{res.fatG * 9} kcal</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
