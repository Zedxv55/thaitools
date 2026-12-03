import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateCompoundInterest } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CompoundInterestCalculatorTool() {
  const tool = getToolBySlug('compound-interest-calculator')!;
  const [principal, setPrincipal] = useState<string>('100000');
  const [monthly, setMonthly] = useState<string>('5000');
  const [rate, setRate] = useState<string>('6');
  const [years, setYears] = useState<string>('10');

  const res = useMemo(() => {
    return calculateCompoundInterest({
      principal: Number(principal) || 0,
      monthlyContribution: Number(monthly) || 0,
      annualRatePercent: Number(rate) || 0,
      years: Number(years) || 1,
    });
  }, [principal, monthly, rate, years]);

  const summary = `เงินต้นเริ่มต้น ${fmt(Number(principal) || 0)} บาท + ออมเพิ่มเดือนละ ${fmt(Number(monthly) || 0)} บาท นาน ${years} ปี (ผลตอบแทน ${rate}%/ปี) -> เงินรวม ${fmt(res.finalBalance)} บาท (ดอกเบี้ยทบต้น ${fmt(res.totalInterest)} บาท)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมายหรือการชักชวนลงทุน
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ci-p" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เงินต้นเริ่มต้น (บาท)</label>
            <input id="ci-p" type="number" min={0} value={principal} onChange={(e) => setPrincipal(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ci-m" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ออมเพิ่มต่อเดือน (บาท)</label>
            <input id="ci-m" type="number" min={0} value={monthly} onChange={(e) => setMonthly(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ci-r" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ผลตอบแทนต่อปี (%)</label>
            <input id="ci-r" type="number" min={0} max={100} step={0.1} value={rate} onChange={(e) => setRate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="ci-y" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ระยะเวลา (ปี)</label>
            <input id="ci-y" type="number" min={1} max={60} value={years} onChange={(e) => setYears(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ผลคำนวณดอกเบี้ยทบต้น" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ยอดเงินรวมเมื่อครบกำหนด</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.finalBalance)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เงินต้นสะสมทั้งหมด</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.totalPrincipal)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ดอกเบี้ย/ผลตอบแทนสะสม</div>
              <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">+{fmt(res.totalInterest)} ฿</div>
            </div>
          </div>

          <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">ปีที่</th>
                  <th className="px-3 py-2 text-right">เงินต้นสะสม</th>
                  <th className="px-3 py-2 text-right">ดอกเบี้ยสะสม</th>
                  <th className="px-3 py-2 text-right">ยอดรวมปลายปี</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {res.yearlySchedule.map((row) => (
                  <tr key={row.year}>
                    <td className="px-3 py-2">ปีที่ {row.year}</td>
                    <td className="px-3 py-2 text-right">{fmt(row.contributed)}</td>
                    <td className="px-3 py-2 text-right text-emerald-600 dark:text-emerald-400">{fmt(row.interestEarned)}</td>
                    <td className="px-3 py-2 text-right font-semibold">{fmt(row.balance)}</td>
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
