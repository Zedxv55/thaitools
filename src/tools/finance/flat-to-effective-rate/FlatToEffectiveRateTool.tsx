import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { convertFlatToEffectiveRate } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function FlatToEffectiveRateTool() {
  const tool = getToolBySlug('flat-to-effective-rate')!;
  const [principal, setPrincipal] = useState<string>('500000');
  const [flatRate, setFlatRate] = useState<string>('2.99');
  const [months, setMonths] = useState<string>('48');

  const res = useMemo(() => {
    return convertFlatToEffectiveRate(
      Math.max(1, Number(principal) || 1),
      Number(flatRate) || 0,
      Math.max(1, Number(months) || 1),
    );
  }, [principal, flatRate, months]);

  const summary = `ยอดจัดไฟแนนซ์ ${fmt(Number(principal) || 0)} บาท | ดอกเบี้ยคงที่ Flat Rate ${flatRate}% นาน ${months} งวด | เทียบเท่าดอกเบี้ยลดต้นลดดอก (Effective Rate) ${res.effectiveAnnualRatePercent.toFixed(2)}% ต่อปี | ค่างวด ${fmt(res.monthlyInstallment)} บาท/เดือน`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางการเงินหรือสัญญาเช่าซื้อจริง
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="fe-p" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ยอดเงินกู้ / ยอดจัดไฟแนนซ์ (บาท)</label>
            <input id="fe-p" type="number" min={1} value={principal} onChange={(e) => setPrincipal(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="fe-r" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ดอกเบี้ยคงที่ Flat Rate (% ต่อปี)</label>
            <input id="fe-r" type="number" min={0} max={50} step={0.01} value={flatRate} onChange={(e) => setFlatRate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="fe-m" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนงวดผ่อน (เดือน)</label>
            <input id="fe-m" type="number" min={1} max={120} value={months} onChange={(e) => setMonths(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ผลเทียบอัตราดอกเบี้ยที่แท้จริง (Effective Rate / EIR)" actions={<CopyButton text={summary} label="คัดลอกผลลัพธ์" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">Effective Rate ที่แท้จริงต่อปี</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{res.effectiveAnnualRatePercent.toFixed(2)}%</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่างวดต่อเดือน</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.monthlyInstallment)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ดอกเบี้ยรวมทั้งหมด</div>
              <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">{fmt(res.totalInterest)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ยอดชำระรวมต้น+ดอก</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.totalPayment)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
