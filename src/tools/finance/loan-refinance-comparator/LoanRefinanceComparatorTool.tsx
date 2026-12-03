import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { compareLoanRefinance } from '../../../utils/bonusToolsUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function LoanRefinanceComparatorTool() {
  const tool = getToolBySlug('loan-refinance-comparator')!;
  const [principal, setPrincipal] = useState(2_500_000);
  const [oldMonths, setOldMonths] = useState(240);
  const [oldRate, setOldRate] = useState(5.9);
  const [newRate, setNewRate] = useState(3.15);
  const [newMonths, setNewMonths] = useState(240);
  const [fees, setFees] = useState(25_000);

  const res = useMemo(
    () =>
      compareLoanRefinance({
        remainingPrincipal: principal,
        remainingMonths: oldMonths,
        currentRatePercent: oldRate,
        newRatePercent: newRate,
        newTermMonths: newMonths,
        closingFeesBaht: fees,
      }),
    [principal, oldMonths, oldRate, newRate, newMonths, fees],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="rf-prin" className="block text-sm font-medium mb-1">ยอดหนี้คงเหลือ (บาท)</label>
            <input
              id="rf-prin"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rf-oldrate" className="block text-sm font-medium mb-1">ดอกเบี้ยเดิม (% ต่อปี)</label>
            <input
              id="rf-oldrate"
              type="number"
              step="0.05"
              value={oldRate}
              onChange={(e) => setOldRate(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rf-oldm" className="block text-sm font-medium mb-1">งวดคงเหลือเดิม (เดือน)</label>
            <input
              id="rf-oldm"
              type="number"
              min={1}
              value={oldMonths}
              onChange={(e) => setOldMonths(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rf-newrate" className="block text-sm font-medium mb-1">ดอกเบี้ยใหม่รีไฟแนนซ์ (%)</label>
            <input
              id="rf-newrate"
              type="number"
              step="0.05"
              value={newRate}
              onChange={(e) => setNewRate(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rf-newm" className="block text-sm font-medium mb-1">จำนวนงวดใหม่ (เดือน)</label>
            <input
              id="rf-newm"
              type="number"
              min={1}
              value={newMonths}
              onChange={(e) => setNewMonths(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="rf-fees" className="block text-sm font-medium mb-1">ค่าจดจำนอง/ประเมิน/อากร (฿)</label>
            <input
              id="rf-fees"
              type="number"
              min={0}
              value={fees}
              onChange={(e) => setFees(Math.max(0, Number(e.target.value) || 0))}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <ResultBox
          title="สรุปความคุ้มค่ารีไฟแนนซ์ (Refinance Break-Even)"
          copyText={`ค่างวดเดิม: ${fmt(res.currentMonthlyPayment)} ฿ -> ใหม่: ${fmt(res.newMonthlyPayment)} ฿\nประหยัดดอกเบี้ยสุทธิหลังหักค่าใช้จ่าย: ${fmt(res.netSavingsAfterFees)} ฿\nจุดคุ้มทุน: ${res.breakEvenMonths !== null ? `${res.breakEvenMonths} เดือน` : 'ไม่คุ้มทุน'}`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ค่างวดเดิม vs ใหม่/เดือน</p>
              <p className="font-bold">{fmt(res.currentMonthlyPayment)} → {fmt(res.newMonthlyPayment)} ฿</p>
              <p className="text-xs text-teal-600">ลดลง {fmt(res.monthlyDifference)} ฿/เดือน</p>
            </div>
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3 border border-teal-200 dark:border-teal-800">
              <p className="text-xs text-teal-700 dark:text-teal-300">ประหยัดสุทธิ (หักค่าธรรมเนียมแล้ว)</p>
              <p className="text-lg font-bold text-teal-800 dark:text-teal-200">{fmt(res.netSavingsAfterFees)} ฿</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">จุดคุ้มทุนค่าใช้จ่ายรีไฟแนนซ์</p>
              <p className="text-lg font-bold">
                {res.breakEvenMonths !== null ? `ประมาณ ${res.breakEvenMonths} เดือน` : 'ไม่คุ้มทุน (ดอกเบี้ยใหม่สูงกว่าเดิม)'}
              </p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
