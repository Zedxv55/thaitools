import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateAirconBtu } from '../../../utils/lifeUtils';

export default function AirconBtuCalculatorTool() {
  const tool = getToolBySlug('aircon-btu-calculator')!;
  const [widthM, setWidthM] = useState<string>('4');
  const [lengthM, setLengthM] = useState<string>('5');
  const [roomFactor, setRoomFactor] = useState<string>('750');
  const [occupants, setOccupants] = useState<string>('2');

  const res = useMemo(() => {
    return calculateAirconBtu({
      widthM: Math.max(1, Number(widthM) || 1),
      lengthM: Math.max(1, Number(lengthM) || 1),
      sunExposureFactor: Number(roomFactor) || 750,
      occupants: Number(occupants) || 2,
    });
  }, [widthM, lengthM, roomFactor, occupants]);

  const summary = `ขนาดห้อง ${res.areaSqm.toFixed(1)} ตร.ม. (${widthM}×${lengthM} ม.) | ค่าความร้อนคำนวณ ${res.rawBtu.toLocaleString('th-TH')} BTU | แนะนำติดแอร์ขนาด ${res.recommendedBtu.toLocaleString('th-TH')} BTU`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ac-w" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ความกว้างห้อง (เมตร)</label>
            <input id="ac-w" type="number" min={1} max={50} step={0.5} value={widthM} onChange={(e) => setWidthM(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ac-l" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ความยาวห้อง (เมตร)</label>
            <input id="ac-l" type="number" min={1} max={50} step={0.5} value={lengthM} onChange={(e) => setLengthM(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ac-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ลักษณะห้องและทิศแดด</label>
            <select id="ac-type" value={roomFactor} onChange={(e) => setRoomFactor(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm">
              <option value="700">ห้องนอน ไม่โดนแดด / เพดานปกติ (×700)</option>
              <option value="750">ห้องนอนทั่วไป / คอนโด (×750)</option>
              <option value="850">ห้องรับแขก / โดนแดดบ่าย (×850)</option>
              <option value="950">ห้องกระจก / ใต้หลังคา / ร้านค้า (×950)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ac-ppl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนคนใช้งานปกติ (คน)</label>
            <input id="ac-ppl" type="number" min={1} max={50} value={occupants} onChange={(e) => setOccupants(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ขนาด BTU แอร์ที่แนะนำ" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ขนาดแอร์มาตรฐานที่แนะนำ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">
                {res.recommendedBtu.toLocaleString('th-TH')} BTU
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่า BTU คำนวณจริง</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.rawBtu.toLocaleString('th-TH')} BTU</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">พื้นที่ห้องรวม</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.areaSqm.toFixed(1)} ตร.ม.</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
