import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateRoomPaintWallpaper } from '../../../utils/bonusToolsUtils';

export default function RoomPaintWallpaperCalculatorTool() {
  const tool = getToolBySlug('room-paint-wallpaper-calculator')!;
  const [lengthM, setLengthM] = useState(4.5);
  const [widthM, setWidthM] = useState(3.5);
  const [heightM, setHeightM] = useState(2.8);
  const [doors, setDoors] = useState(1);
  const [windows, setWindows] = useState(2);
  const [coats, setCoats] = useState(2);
  const [coverage, setCoverage] = useState(10);

  const res = useMemo(
    () =>
      calculateRoomPaintWallpaper({
        roomLengthM: lengthM,
        roomWidthM: widthM,
        wallHeightM: heightM,
        doorsCount: doors,
        windowsCount: windows,
        coats,
        coverageSqmPerLiter: coverage,
      }),
    [lengthM, widthM, heightM, doors, windows, coats, coverage],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label htmlFor="rp-len" className="block text-sm font-medium mb-1">ความยาวห้อง (ม.)</label>
            <input
              id="rp-len"
              type="number"
              step="0.1"
              value={lengthM}
              onChange={(e) => setLengthM(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rp-wid" className="block text-sm font-medium mb-1">ความกว้างห้อง (ม.)</label>
            <input
              id="rp-wid"
              type="number"
              step="0.1"
              value={widthM}
              onChange={(e) => setWidthM(Math.max(0.5, Number(e.target.value) || 0.5))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rp-hei" className="block text-sm font-medium mb-1">ความสูงฝ้าผนัง (ม.)</label>
            <input
              id="rp-hei"
              type="number"
              step="0.1"
              value={heightM}
              onChange={(e) => setHeightM(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rp-coats" className="block text-sm font-medium mb-1">จำนวนรอบทาสี</label>
            <input
              id="rp-coats"
              type="number"
              min={1}
              max={5}
              value={coats}
              onChange={(e) => setCoats(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rp-doors" className="block text-sm font-medium mb-1">จำนวนประตู (~1.8 ตร.ม.)</label>
            <input
              id="rp-doors"
              type="number"
              min={0}
              value={doors}
              onChange={(e) => setDoors(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rp-win" className="block text-sm font-medium mb-1">จำนวนหน้าต่าง (~1.44 ตร.ม.)</label>
            <input
              id="rp-win"
              type="number"
              min={0}
              value={windows}
              onChange={(e) => setWindows(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div className="col-span-2 sm:col-span-2">
            <label htmlFor="rp-cov" className="block text-sm font-medium mb-1">พื้นที่ทาต่อ 1 ลิตร (ตร.ม./ลิตร)</label>
            <input
              id="rp-cov"
              type="number"
              min={1}
              value={coverage}
              onChange={(e) => setCoverage(Math.max(1, Number(e.target.value) || 10))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ResultBox
          title="สรุปปริมาณสีทาบ้านและวอลเปเปอร์ที่ต้องซื้อ"
          copyText={`พื้นที่ผนังสุทธิ: ${res.netPaintAreaSqm} ตร.ม. | ทาสี ${coats} รอบ ใช้สี ${res.litersNeeded} ลิตร (~${res.gallons378L} แกลลอน) หรือใช้วอลเปเปอร์ ~${res.wallpaperRollsNeeded} ม้วน`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">พื้นที่ผนังสุทธิ</p>
              <p className="text-lg font-bold">{res.netPaintAreaSqm} ตร.ม.</p>
              <p className="text-xs text-slate-400">หักประตู/หน้าต่าง {res.openingsAreaSqm} ตร.ม.</p>
            </div>
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3 border border-teal-200 dark:border-teal-800">
              <p className="text-xs text-teal-700 dark:text-teal-300">สีที่ต้องใช้ ({coats} รอบ)</p>
              <p className="text-lg font-bold text-teal-800 dark:text-teal-200">{res.litersNeeded} ลิตร</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ถังแกลลอน (3.785 ลิตร)</p>
              <p className="text-lg font-bold">{res.gallons378L} แกลลอน</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">วอลเปเปอร์ (ม้วน 5.3 ตร.ม.)</p>
              <p className="text-lg font-bold">{res.wallpaperRollsNeeded} ม้วน</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
