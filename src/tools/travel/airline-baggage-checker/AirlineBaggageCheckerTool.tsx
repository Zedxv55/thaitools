import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { AIRLINE_BAGGAGE_PRESETS, checkAirlineBaggage } from '../../../utils/travelUtils';

export default function AirlineBaggageCheckerTool() {
  const tool = getToolBySlug('airline-baggage-checker')!;
  const [presetId, setPresetId] = useState(AIRLINE_BAGGAGE_PRESETS[0].id);
  const [heightCm, setHeightCm] = useState(55);
  const [widthCm, setWidthCm] = useState(35);
  const [depthCm, setDepthCm] = useState(22);
  const [cabinKg, setCabinKg] = useState(6.5);
  const [checkedKg, setCheckedKg] = useState(19);

  const status = useMemo(
    () => checkAirlineBaggage(presetId, [heightCm, widthCm, depthCm], cabinKg, checkedKg),
    [presetId, heightCm, widthCm, depthCm, cabinKg, checkedKg],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div>
            <label htmlFor="airline-select" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              สายการบินอ้างอิง
            </label>
            <select
              id="airline-select"
              value={presetId}
              onChange={(e) => setPresetId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {AIRLINE_BAGGAGE_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.airline}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <label htmlFor="bag-h" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                สูง (ซม.)
              </label>
              <input
                id="bag-h"
                type="number"
                value={heightCm}
                onChange={(e) => setHeightCm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bag-w" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                กว้าง (ซม.)
              </label>
              <input
                id="bag-w"
                type="number"
                value={widthCm}
                onChange={(e) => setWidthCm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bag-d" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                หนา (ซม.)
              </label>
              <input
                id="bag-d"
                type="number"
                value={depthCm}
                onChange={(e) => setDepthCm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bag-cabin-kg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                หนัก Carry-on (กก.)
              </label>
              <input
                id="bag-cabin-kg"
                type="number"
                step="0.5"
                value={cabinKg}
                onChange={(e) => setCabinKg(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="bag-check-kg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                หนักโหลดใต้ท้อง (กก.)
              </label>
              <input
                id="bag-check-kg"
                type="number"
                step="0.5"
                value={checkedKg}
                onChange={(e) => setCheckedKg(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox
          title={`ผลตรวจสอบสัมภาระ — ${status.preset.airline}`}
          copyText={`${status.preset.airline}\nCarry-on Size: ${status.cabinSizeOk ? 'ผ่าน' : 'เกินขนาด'}\nCarry-on Weight: ${status.cabinWeightOk ? 'ผ่าน' : 'เกิน'}\nChecked Size (${status.bagLinearSumCm} cm): ${status.checkedSizeOk ? 'ผ่าน' : 'เกิน'}`}
        >
          <div className="space-y-3 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className={`rounded-lg p-3 border ${status.cabinSizeOk && status.cabinWeightOk ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40' : 'border-rose-300 bg-rose-50/70 dark:bg-rose-950/40'}`}>
                <p className="font-semibold">ถือขึ้นเครื่อง (Cabin / Carry-on)</p>
                <p className="text-xs mt-1">
                  เกณฑ์: ≤ {status.preset.cabinMaxCm.join('×')} ซม. | {status.preset.cabinMaxKg} กก.
                </p>
                <p className="mt-1 font-bold">
                  ขนาด: {status.cabinSizeOk ? 'ผ่าน' : 'เกินขนาด'} · น้ำหนัก: {status.cabinWeightOk ? 'ผ่าน' : 'เกินน้ำหนัก'}
                </p>
              </div>
              <div className={`rounded-lg p-3 border ${status.checkedSizeOk && status.checkedWeightOk ? 'border-emerald-300 bg-emerald-50/70 dark:bg-emerald-950/40' : 'border-rose-300 bg-rose-50/70 dark:bg-rose-950/40'}`}>
                <p className="font-semibold">โหลดใต้ท้องเครื่อง (Checked)</p>
                <p className="text-xs mt-1">
                  ผลรวม ก+ย+ส ของคุณ: {status.bagLinearSumCm} / {status.preset.checkedMaxSumCm} ซม. | เกณฑ์ {status.preset.checkedMaxKg} กก.
                </p>
                <p className="mt-1 font-bold">
                  ขนาดรวม: {status.checkedSizeOk ? 'ผ่าน' : 'เกิน 158 ซม.'} · น้ำหนัก: {status.checkedWeightOk ? 'ผ่าน' : 'เกินโควต้าพื้นฐาน'}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">หมายเหตุ: {status.preset.noteTh}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
