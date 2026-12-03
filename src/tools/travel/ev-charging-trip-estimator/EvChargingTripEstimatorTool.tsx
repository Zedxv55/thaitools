import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { estimateEvCharging } from '../../../utils/travelUtils';

export default function EvChargingTripEstimatorTool() {
  const tool = getToolBySlug('ev-charging-trip-estimator')!;
  const [batteryKwh, setBatteryKwh] = useState(60.5);
  const [startSoc, setStartSoc] = useState(20);
  const [targetSoc, setTargetSoc] = useState(80);
  const [chargerKw, setChargerKw] = useState(50);
  const [pricePerKwh, setPricePerKwh] = useState(7.5);
  const [efficiency, setEfficiency] = useState(90);

  const res = useMemo(
    () =>
      estimateEvCharging({
        batteryKwh,
        startSocPercent: startSoc,
        targetSocPercent: targetSoc,
        chargerKw,
        efficiencyPercent: efficiency,
        pricePerKwhBaht: pricePerKwh,
      }),
    [batteryKwh, startSoc, targetSoc, chargerKw, efficiency, pricePerKwh],
  );

  const hours = Math.floor(res.estimatedMinutes / 60);
  const mins = res.estimatedMinutes % 60;
  const durationLabel = hours > 0 ? `${hours} ชม. ${mins} นาที` : `${mins} นาที`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { label: 'AC Home 7 kW (On-Peak)', kw: 7, price: 4.5 },
              { label: 'DC Fast 50 kW (สถานีทั่วไป)', kw: 50, price: 7.5 },
              { label: 'DC Ultra Fast 120 kW', kw: 120, price: 7.9 },
            ].map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setChargerKw(p.kw);
                  setPricePerKwh(p.price);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ev-bat" className="block text-sm font-medium mb-1">ความจุแบตเตอรี่ (kWh)</label>
              <input
                id="ev-bat"
                type="number"
                step="0.5"
                value={batteryKwh}
                onChange={(e) => setBatteryKwh(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-start" className="block text-sm font-medium mb-1">แบตเริ่มต้น ({startSoc}%)</label>
              <input
                id="ev-start"
                type="range"
                min={0}
                max={95}
                value={startSoc}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setStartSoc(v);
                  if (v > targetSoc) setTargetSoc(v);
                }}
                className="w-full accent-teal-600"
              />
            </div>
            <div>
              <label htmlFor="ev-target" className="block text-sm font-medium mb-1">เป้าหมาย ({targetSoc}%)</label>
              <input
                id="ev-target"
                type="range"
                min={5}
                max={100}
                value={targetSoc}
                onChange={(e) => setTargetSoc(Math.max(startSoc, Number(e.target.value)))}
                className="w-full accent-teal-600"
              />
            </div>
            <div>
              <label htmlFor="ev-kw" className="block text-sm font-medium mb-1">กำลังไฟตู้ชาร์จ (kW)</label>
              <input
                id="ev-kw"
                type="number"
                value={chargerKw}
                onChange={(e) => setChargerKw(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-price" className="block text-sm font-medium mb-1">ค่าไฟ (บาท / kWh)</label>
              <input
                id="ev-price"
                type="number"
                step="0.1"
                value={pricePerKwh}
                onChange={(e) => setPricePerKwh(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ev-eff" className="block text-sm font-medium mb-1">ประสิทธิภาพการชาร์จ (%)</label>
              <input
                id="ev-eff"
                type="number"
                min={50}
                max={100}
                value={efficiency}
                onChange={(e) => setEfficiency(Math.max(50, Math.min(100, Number(e.target.value) || 90)))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox
          title="ประมาณการเวลาและค่าชาร์จรถยนต์ไฟฟ้า"
          copyText={`ชาร์จ ${startSoc}% -> ${targetSoc}% ใช้เวลาประมาณ ${durationLabel} พลังงานจากตู้ ${res.energyDrawnKwh} kWh ค่าไฟ ${res.estimatedCostBaht} บาท`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">เวลาชาร์จโดยประมาณ</p>
              <p className="text-lg font-bold text-teal-700 dark:text-teal-400">{durationLabel}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ค่าไฟประมาณการ</p>
              <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{res.estimatedCostBaht.toLocaleString('th-TH')} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ไฟเข้าแบตเตอรี่</p>
              <p className="text-base font-semibold">{res.energyAddedKwh} kWh</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ไฟที่ตู้จ่ายจริง (รวม Loss)</p>
              <p className="text-base font-semibold">{res.energyDrawnKwh} kWh</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
