import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateFuelTripCost } from '../../../utils/lifeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function FuelTripCostCalculatorTool() {
  const tool = getToolBySlug('fuel-trip-cost-calculator')!;
  const [distanceKm, setDistanceKm] = useState<string>('320');
  const [consumption, setConsumption] = useState<string>('15');
  const [fuelPrice, setFuelPrice] = useState<string>('36.5');
  const [tollFees, setTollFees] = useState<string>('140');
  const [passengers, setPassengers] = useState<string>('3');

  const res = useMemo(() => {
    return calculateFuelTripCost({
      distanceKm: Number(distanceKm) || 0,
      consumptionKmPerLiter: Number(consumption) || 15,
      fuelPricePerLiter: Number(fuelPrice) || 0,
      tollFees: Number(tollFees) || 0,
      passengers: Number(passengers) || 1,
    });
  }, [distanceKm, consumption, fuelPrice, tollFees, passengers]);

  const summary = `ระยะทาง ${distanceKm} กม. | ใช้น้ำมัน ${res.litersUsed.toFixed(2)} ลิตร = ${fmt(res.fuelCost)} บ. + ทางด่วน ${fmt(Number(tollFees) || 0)} บ. | รวม ${fmt(res.totalTripCost)} บาท | หาร ${passengers} คน ตกคนละ ${fmt(res.perPerson)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <label htmlFor="ft-dist" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ระยะทางรวม (กม.)</label>
            <input id="ft-dist" type="number" min={0} value={distanceKm} onChange={(e) => setDistanceKm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ft-kml" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อัตราสิ้นเปลือง (กม./ลิตร)</label>
            <input id="ft-kml" type="number" min={1} step={0.5} value={consumption} onChange={(e) => setConsumption(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ft-price" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ราคาน้ำมัน (บาท/ลิตร)</label>
            <input id="ft-price" type="number" min={0} step={0.1} value={fuelPrice} onChange={(e) => setFuelPrice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ft-toll" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ค่าทางด่วน/มอเตอร์เวย์ (บาท)</label>
            <input id="ft-toll" type="number" min={0} value={tollFees} onChange={(e) => setTollFees(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ft-pax" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนคนหารทริป</label>
            <input id="ft-pax" type="number" min={1} max={50} value={passengers} onChange={(e) => setPassengers(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="สรุปค่าน้ำมันและค่าเดินทางตลอดทริป" actions={<CopyButton text={summary} label="คัดลอกสรุปส่งเพื่อน" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ค่าใช้จ่ายทริปรวมทั้งหมด</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.totalTripCost)} ฿</div>
              <div className="text-[11px] text-teal-600 mt-0.5">ตกคนละ {fmt(res.perPerson)} ฿ ({passengers} คน)</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่าน้ำมันเฉพาะระยะทาง</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.fuelCost)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ปริมาณน้ำมันที่ใช้</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.litersUsed.toFixed(2)} ลิตร</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่าน้ำมันเฉลี่ยต่อ กม.</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.costPerKm)} ฿/กม.</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
