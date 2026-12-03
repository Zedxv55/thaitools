import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateElectricityCost } from '../../../utils/lifeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const APPLIANCE_PRESETS = [
  { label: 'แอร์ Inverter 12,000 BTU (~900W)', watts: '900', hours: '8' },
  { label: 'เครื่องทำน้ำอุ่น (~3,500W)', watts: '3500', hours: '0.5' },
  { label: 'พัดลมตั้งพื้น (~55W)', watts: '55', hours: '10' },
  { label: 'คอมพิวเตอร์ PC + จอ (~250W)', watts: '250', hours: '8' },
  { label: 'ตู้เย็น 2 ประตู (เฉลี่ย ~120W)', watts: '120', hours: '24' },
] as const;

export default function ElectricityCostCalculatorTool() {
  const tool = getToolBySlug('electricity-cost-calculator')!;
  const [watts, setWatts] = useState<string>('900');
  const [hoursPerDay, setHoursPerDay] = useState<string>('8');
  const [daysPerMonth, setDaysPerMonth] = useState<string>('30');
  const [ratePerUnit, setRatePerUnit] = useState<string>('4.20');

  const res = useMemo(() => {
    return calculateElectricityCost({
      watts: Number(watts) || 0,
      hoursPerDay: Number(hoursPerDay) || 0,
      daysPerMonth: Number(daysPerMonth) || 0,
      ratePerUnit: Number(ratePerUnit) || 0,
    });
  }, [watts, hoursPerDay, daysPerMonth, ratePerUnit]);

  const summary = `กำลังไฟ ${watts}W เปิดวันละ ${hoursPerDay} ชม. (${daysPerMonth} วัน/ด.) @ ${ratePerUnit} บ./หน่วย -> ใช้ไฟ ${res.monthlyUnits.toFixed(1)} หน่วย/เดือน = ${fmt(res.monthlyCost)} บาท/เดือน`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {APPLIANCE_PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setWatts(p.watts);
                setHoursPerDay(p.hours);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs hover:border-teal-500"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="el-w" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">กำลังไฟฟ้า (วัตต์ / W)</label>
            <input id="el-w" type="number" min={0} value={watts} onChange={(e) => setWatts(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="el-h" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ชั่วโมงใช้งานต่อวัน</label>
            <input id="el-h" type="number" min={0} max={24} step={0.5} value={hoursPerDay} onChange={(e) => setHoursPerDay(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="el-d" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนวันต่อเดือน</label>
            <input id="el-d" type="number" min={1} max={31} value={daysPerMonth} onChange={(e) => setDaysPerMonth(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="el-r" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ค่าไฟเฉลี่ยต่อหน่วย (บาท/kWh)</label>
            <input id="el-r" type="number" min={0} step={0.05} value={ratePerUnit} onChange={(e) => setRatePerUnit(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ประมาณการค่าไฟฟ้าเครื่องใช้ไฟฟ้า" actions={<CopyButton text={summary} label="คัดลอกผลลัพธ์" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ค่าไฟต่อเดือนโดยประมาณ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.monthlyCost)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">หน่วยไฟต่อเดือน</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.monthlyUnits.toFixed(2)} หน่วย</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">หน่วยไฟต่อวัน</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.dailyUnits.toFixed(2)} หน่วย</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่าไฟรวมทั้งปี</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.yearlyCost)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
