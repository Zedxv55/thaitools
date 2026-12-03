import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateSeverancePay } from '../../../utils/financeUtils';
import { SEVERANCE_TIERS, THAI_STATUTORY_YEAR_BE } from '../../../utils/rates';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function SeverancePayCalculatorTool() {
  const tool = getToolBySlug('severance-pay-calculator')!;
  const [salary, setSalary] = useState<string>('30000');
  const [years, setYears] = useState<string>('3');
  const [months, setMonths] = useState<string>('6');
  const [days, setDays] = useState<string>('0');

  const totalDays = useMemo(() => {
    return (Number(years) || 0) * 365 + (Number(months) || 0) * 30 + (Number(days) || 0);
  }, [years, months, days]);

  const res = useMemo(() => {
    return calculateSeverancePay(Number(salary) || 0, totalDays);
  }, [salary, totalDays]);

  const summary = `เงินเดือนสุดท้าย ${fmt(Number(salary) || 0)} บาท | อายุงาน ${years} ปี ${months} เดือน ${days} วัน (${res.tierLabel}) | สิทธิค่าชดเชย ${res.compensationDays} วัน = ${fmt(res.severanceAmount)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมาย (อ้างอิง พ.ร.บ. คุ้มครองแรงงาน มาตรา 118 ณ ปี พ.ศ. {THAI_STATUTORY_YEAR_BE})
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="sev-salary" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              ค่าจ้างเดือนสุดท้าย (บาท)
            </label>
            <input id="sev-salary" type="number" min={0} value={salary} onChange={(e) => setSalary(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="sev-y" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อายุงาน (ปี)</label>
            <input id="sev-y" type="number" min={0} max={60} value={years} onChange={(e) => setYears(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="sev-m" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อายุงาน (เดือน)</label>
            <input id="sev-m" type="number" min={0} max={11} value={months} onChange={(e) => setMonths(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="sev-d" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อายุงาน (วัน)</label>
            <input id="sev-d" type="number" min={0} max={364} value={days} onChange={(e) => setDays(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="สิทธิค่าชดเชยกรณีเลิกจ้างโดยไม่มีความผิด" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ค่าชดเชยที่พึงได้รับ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.severanceAmount)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">จำนวนวันค่าชดเชย</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.compensationDays} วัน</div>
              <div className="text-[11px] text-slate-400">ฐานวันละ {fmt(res.dailyWage)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เกณฑ์อายุงาน</div>
              <div className="mt-1 text-base font-bold text-slate-900 dark:text-slate-100">{res.tierLabel}</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">ช่วงอายุงานตามกฎหมายแรงงาน</th>
                  <th className="px-3 py-2 text-right">อัตราค่าชดเชย (วัน)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {SEVERANCE_TIERS.map((tier) => (
                  <tr key={tier.label} className={tier.label === res.tierLabel ? 'bg-teal-50/60 dark:bg-teal-950/20 font-semibold text-teal-800 dark:text-teal-200' : ''}>
                    <td className="px-3 py-2">{tier.label}</td>
                    <td className="px-3 py-2 text-right">{tier.compensationDays} วัน</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
