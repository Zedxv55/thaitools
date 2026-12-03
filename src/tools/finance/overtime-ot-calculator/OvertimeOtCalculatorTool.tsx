import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateOvertimePay } from '../../../utils/financeUtils';
import { THAI_STATUTORY_YEAR_BE } from '../../../utils/rates';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function OvertimeOtCalculatorTool() {
  const tool = getToolBySlug('overtime-ot-calculator')!;
  const [salaryType, setSalaryType] = useState<'monthly' | 'daily'>('monthly');
  const [baseWage, setBaseWage] = useState<string>('24000');
  const [hoursPerDay, setHoursPerDay] = useState<string>('8');
  const [otNormalHours, setOtNormalHours] = useState<string>('4');
  const [holidayWorkHours, setHolidayWorkHours] = useState<string>('0');
  const [holidayOtHours, setHolidayOtHours] = useState<string>('0');

  const res = useMemo(() => {
    return calculateOvertimePay({
      salaryType,
      baseWage: Number(baseWage) || 0,
      workHoursPerDay: Number(hoursPerDay) || 8,
      otNormalHours: Number(otNormalHours) || 0,
      holidayWorkHours: Number(holidayWorkHours) || 0,
      holidayOtHours: Number(holidayOtHours) || 0,
    });
  }, [salaryType, baseWage, hoursPerDay, otNormalHours, holidayWorkHours, holidayOtHours]);

  const summary = `ค่าจ้างต่อชั่วโมง ${fmt(res.hourlyRate)} บาท | OT วันทำงาน (1.5x): ${fmt(res.normalOtPay)} บาท | ทำงานวันหยุด (${salaryType === 'monthly' ? '1x' : '2x'}): ${fmt(res.holidayWorkPay)} บาท | OT วันหยุด (3x): ${fmt(res.holidayOtPay)} บาท | รวมค่าล่วงเวลาทั้งสิ้น ${fmt(res.totalOtPay)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมาย (อ้างอิง พ.ร.บ. คุ้มครองแรงงาน ปี พ.ศ. {THAI_STATUTORY_YEAR_BE})
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="ot-type" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ประเภทค่าจ้าง
            </label>
            <select
              id="ot-type"
              value={salaryType}
              onChange={(e) => {
                const next = e.target.value as 'monthly' | 'daily';
                setSalaryType(next);
                setBaseWage(next === 'monthly' ? '24000' : '400');
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            >
              <option value="monthly">พนักงานรายเดือน (ฐาน ÷ 30 ÷ ชม.)</option>
              <option value="daily">พนักงานรายวัน (ค่าแรงรายวัน ÷ ชม.)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ot-wage" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              {salaryType === 'monthly' ? 'เงินเดือน (บาท/เดือน)' : 'ค่าจ้างรายวัน (บาท/วัน)'}
            </label>
            <input id="ot-wage" type="number" min={0} value={baseWage} onChange={(e) => setBaseWage(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ot-hpd" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชั่วโมงทำงานปกติต่อวัน
            </label>
            <input id="ot-hpd" type="number" min={1} max={12} value={hoursPerDay} onChange={(e) => setHoursPerDay(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ot-15" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชม. OT วันทำงานปกติ (1.5 เท่า)
            </label>
            <input id="ot-15" type="number" min={0} step={0.5} value={otNormalHours} onChange={(e) => setOtNormalHours(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ot-hol" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชม. ทำงานในวันหยุด ({salaryType === 'monthly' ? 'เพิ่ม 1 เท่า' : '2 เท่า'})
            </label>
            <input id="ot-hol" type="number" min={0} step={0.5} value={holidayWorkHours} onChange={(e) => setHolidayWorkHours(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ot-3" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชม. OT ในวันหยุด (3 เท่า)
            </label>
            <input id="ot-3" type="number" min={0} step={0.5} value={holidayOtHours} onChange={(e) => setHolidayOtHours(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="สรุปค่าล่วงเวลา (OT)" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ค่า OT รวมทั้งหมด</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.totalOtPay)} ฿</div>
              <div className="text-[11px] text-teal-600 dark:text-teal-400">อัตราฐาน {fmt(res.hourlyRate)} บ./ชม.</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">OT วันปกติ (1.5x)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.normalOtPay)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ทำงานวันหยุด ({salaryType === 'monthly' ? '1x' : '2x'})</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.holidayWorkPay)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">OT วันหยุด (3x)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.holidayOtPay)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
