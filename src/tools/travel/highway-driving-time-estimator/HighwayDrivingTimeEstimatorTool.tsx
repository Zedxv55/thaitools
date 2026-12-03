import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { estimateHighwayDrive } from '../../../utils/travelUtils';

const ROUTE_PRESETS = [
  { label: 'กทม. → เชียงใหม่ (700 กม.)', distanceKm: 700, speed: 85, stops: 2, toll: 120 },
  { label: 'กทม. → พัทยา (150 กม.)', distanceKm: 150, speed: 90, stops: 0, toll: 105 },
  { label: 'กทม. → หัวหิน (200 กม.)', distanceKm: 200, speed: 80, stops: 1, toll: 55 },
  { label: 'กทม. → ขอนแก่น (450 กม.)', distanceKm: 450, speed: 85, stops: 1, toll: 150 },
];

export default function HighwayDrivingTimeEstimatorTool() {
  const tool = getToolBySlug('highway-driving-time-estimator')!;
  const [distanceKm, setDistanceKm] = useState(450);
  const [avgSpeedKmh, setAvgSpeedKmh] = useState(85);
  const [restStops, setRestStops] = useState(1);
  const [restMinutes, setRestMinutes] = useState(20);
  const [tollBaht, setTollBaht] = useState(150);
  const [fuelPerKm, setFuelPerKm] = useState(2.4);
  const [departTime, setDepartTime] = useState('07:00');

  const res = useMemo(
    () =>
      estimateHighwayDrive({
        distanceKm,
        avgSpeedKmh,
        restStopsCount: restStops,
        restMinutesPerStop: restMinutes,
        tollBaht,
        fuelCostPerKmBaht: fuelPerKm,
      }),
    [distanceKm, avgSpeedKmh, restStops, restMinutes, tollBaht, fuelPerKm],
  );

  const etaStr = useMemo(() => {
    const [hh, mm] = departTime.split(':').map((n) => Number(n) || 0);
    const total = (hh * 60 + mm + res.totalMinutes) % 1440;
    const eh = Math.floor(total / 60);
    const em = total % 60;
    const dayShift = Math.floor((hh * 60 + mm + res.totalMinutes) / 1440);
    return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')} น.${dayShift > 0 ? ` (+${dayShift} วัน)` : ''}`;
  }, [departTime, res.totalMinutes]);

  const totalH = Math.floor(res.totalMinutes / 60);
  const totalM = res.totalMinutes % 60;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {ROUTE_PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => {
                  setDistanceKm(p.distanceKm);
                  setAvgSpeedKmh(p.speed);
                  setRestStops(p.stops);
                  setTollBaht(p.toll);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="hw-dist" className="block text-sm font-medium mb-1">ระยะทาง (กม.)</label>
              <input
                id="hw-dist"
                type="number"
                value={distanceKm}
                onChange={(e) => setDistanceKm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hw-speed" className="block text-sm font-medium mb-1">ความเร็วเฉลี่ย (กม./ชม.)</label>
              <input
                id="hw-speed"
                type="number"
                value={avgSpeedKmh}
                onChange={(e) => setAvgSpeedKmh(Math.max(10, Number(e.target.value) || 10))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hw-depart" className="block text-sm font-medium mb-1">เวลาออกเดินทาง</label>
              <input
                id="hw-depart"
                type="time"
                value={departTime}
                onChange={(e) => setDepartTime(e.target.value || '07:00')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hw-stops" className="block text-sm font-medium mb-1">จำนวนจุดแวะพัก</label>
              <input
                id="hw-stops"
                type="number"
                min={0}
                value={restStops}
                onChange={(e) => setRestStops(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hw-restm" className="block text-sm font-medium mb-1">พักจุดละ (นาที)</label>
              <input
                id="hw-restm"
                type="number"
                min={0}
                value={restMinutes}
                onChange={(e) => setRestMinutes(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="hw-toll" className="block text-sm font-medium mb-1">ค่าทางด่วน/มอเตอร์เวย์ (฿)</label>
              <input
                id="hw-toll"
                type="number"
                min={0}
                value={tollBaht}
                onChange={(e) => setTollBaht(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div className="col-span-2 sm:col-span-1">
              <label htmlFor="hw-fuel" className="block text-sm font-medium mb-1">ค่าน้ำมัน/ไฟเฉลี่ย (฿/กม.)</label>
              <input
                id="hw-fuel"
                type="number"
                step="0.1"
                min={0}
                value={fuelPerKm}
                onChange={(e) => setFuelPerKm(Math.max(0, Number(e.target.value) || 0))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox
          title="เวลาถึงปลายทางและงบเดินทางโดยประมาณ"
          copyText={`ระยะทาง ${distanceKm} กม. ใช้เวลารวม ${totalH} ชม. ${totalM} นาที ถึงประมาณ ${etaStr} ค่าน้ำมัน+ทางด่วนรวม ${res.totalTripCostBaht} บาท`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">เวลาถึงปลายทาง (ETA)</p>
              <p className="text-lg font-bold text-teal-700 dark:text-teal-400">{etaStr}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">เวลาเดินทางรวมพัก</p>
              <p className="text-lg font-bold">{totalH} ชม. {totalM} นาที</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ค่าน้ำมัน/ชาร์จประมาณ</p>
              <p className="text-base font-semibold">{res.estimatedFuelBaht.toLocaleString('th-TH')} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">รวมทางด่วนทั้งหมด</p>
              <p className="text-base font-bold text-slate-900 dark:text-slate-100">{res.totalTripCostBaht.toLocaleString('th-TH')} ฿</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
