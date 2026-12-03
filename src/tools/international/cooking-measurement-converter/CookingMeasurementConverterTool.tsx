import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { convertCookingVolume, COOKING_UNITS } from '../../../utils/internationalUtils';

type CookingUnitId = (typeof COOKING_UNITS)[number]['id'];

export default function CookingMeasurementConverterTool() {
  const tool = getToolBySlug('cooking-measurement-converter')!;
  const [amount, setAmount] = useState(1);
  const [fromId, setFromId] = useState<CookingUnitId>('cup-us');
  const [toId, setToId] = useState<CookingUnitId>('ml');

  const result = useMemo(() => convertCookingVolume(amount, fromId, toId), [amount, fromId, toId]);
  const fromLabel = COOKING_UNITS.find((u) => u.id === fromId)?.label ?? '';
  const toLabel = COOKING_UNITS.find((u) => u.id === toId)?.label ?? '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="cook-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ปริมาณที่ต้องการแปลง</label>
            <input id="cook-amt" type="number" min="0" step="0.25" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="cook-from" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">จากหน่วยสูตรต้นทาง</label>
            <select id="cook-from" value={fromId} onChange={(e) => setFromId(e.target.value as CookingUnitId)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              {COOKING_UNITS.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="cook-to" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เป็นหน่วยปลายทาง</label>
            <select id="cook-to" value={toId} onChange={(e) => setToId(e.target.value as CookingUnitId)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              {COOKING_UNITS.map((u) => (
                <option key={u.id} value={u.id}>{u.label}</option>
              ))}
            </select>
          </div>
        </div>
        <ResultBox
          title="ผลแปลงหน่วยตวงทำอาหารและเบเกอรี่"
          copyText={`${amount} ${fromLabel} = ${result} ${toLabel}`}
        >
          <div className="space-y-3">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {result} {toLabel}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {COOKING_UNITS.map((u) => (
                <div key={u.id} className="rounded-lg bg-slate-50 dark:bg-slate-800/60 p-2.5">
                  <div className="text-slate-500 truncate">{u.label}</div>
                  <div className="font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {convertCookingVolume(amount, fromId, u.id)}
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
