import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateCompoundInterest } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function DcaInvestmentCalculatorTool() {
  const tool = getToolBySlug('dca-investment-calculator')!;
  const [monthlyAmount, setMonthlyAmount] = useState<string>('5000');
  const [initialAmount, setInitialAmount] = useState<string>('0');
  const [annualReturn, setAnnualReturn] = useState<string>('7');
  const [years, setYears] = useState<string>('15');

  const res = useMemo(() => {
    return calculateCompoundInterest({
      principal: Number(initialAmount) || 0,
      monthlyContribution: Number(monthlyAmount) || 0,
      annualRatePercent: Number(annualReturn) || 0,
      years: Number(years) || 1,
    });
  }, [initialAmount, monthlyAmount, annualReturn, years]);

  const summary = `ออมแบบ DCA เดือนละ ${fmt(Number(monthlyAmount) || 0)} บาท (เริ่มต้น ${fmt(Number(initialAmount) || 0)} บาท) นาน ${years} ปี ผลตอบแทนคาดหวัง ${annualReturn}%/ปี -> มูลค่าพอร์ต ${fmt(res.finalBalance)} บาท (เงินต้น ${fmt(res.totalPrincipal)} บาท / กำไรทบต้น ${fmt(res.totalInterest)} บาท)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำแนะนำการลงทุน (ผลตอบแทนในอนาคตอาจผันผวนตามภาวะตลาด)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="dca-m" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนเงินลงทุนทุกเดือน (บาท)</label>
            <input id="dca-m" type="number" min={0} value={monthlyAmount} onChange={(e) => setMonthlyAmount(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="dca-init" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เงินก้อนเริ่มต้น (บาท)</label>
            <input id="dca-init" type="number" min={0} value={initialAmount} onChange={(e) => setInitialAmount(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="dca-r" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ผลตอบแทนเฉลี่ยต่อปี (%)</label>
            <input id="dca-r" type="number" min={0} max={50} step={0.5} value={annualReturn} onChange={(e) => setAnnualReturn(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="dca-y" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ระยะเวลาลงทุน (ปี)</label>
            <input id="dca-y" type="number" min={1} max={50} value={years} onChange={(e) => setYears(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ประมาณการมูลค่าพอร์ต DCA" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">มูลค่าพอร์ตปลายทาง</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.finalBalance)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เงินลงทุนสะสมรวม ({(Number(years) || 1) * 12} งวด)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.totalPrincipal)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">กำไรจากผลตอบแทนทบต้น</div>
              <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">+{fmt(res.totalInterest)} ฿</div>
            </div>
          </div>

          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="sticky top-0 bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">ปีที่</th>
                  <th className="px-3 py-2 text-right">เงินลงทุนสะสม</th>
                  <th className="px-3 py-2 text-right">กำไรสะสม</th>
                  <th className="px-3 py-2 text-right">มูลค่าพอร์ต</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {res.yearlySchedule.map((row) => (
                  <tr key={row.year}>
                    <td className="px-3 py-2">ปีที่ {row.year}</td>
                    <td className="px-3 py-2 text-right">{fmt(row.contributed)}</td>
                    <td className="px-3 py-2 text-right text-emerald-600">{fmt(row.interestEarned)}</td>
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
