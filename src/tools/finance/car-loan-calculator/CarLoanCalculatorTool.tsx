import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateCarLoan } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function CarLoanCalculatorTool() {
  const tool = getToolBySlug('car-loan-calculator')!;
  const [carPrice, setCarPrice] = useState<string>('850000');
  const [downMode, setDownMode] = useState<'percent' | 'amount'>('percent');
  const [downValue, setDownValue] = useState<string>('20');
  const [flatRate, setFlatRate] = useState<string>('2.49');
  const [months, setMonths] = useState<string>('60');
  const [includeVat, setIncludeVat] = useState<boolean>(false);

  const downAmount = useMemo(() => {
    const price = Math.max(0, Number(carPrice) || 0);
    const val = Math.max(0, Number(downValue) || 0);
    return downMode === 'percent' ? (price * Math.min(99, val)) / 100 : Math.min(price, val);
  }, [carPrice, downMode, downValue]);

  const res = useMemo(() => {
    return calculateCarLoan({
      carPrice: Number(carPrice) || 0,
      downPayment: downAmount,
      flatAnnualRatePercent: Number(flatRate) || 0,
      months: Number(months) || 12,
      includeVat7OnInstallment: includeVat,
    });
  }, [carPrice, downAmount, flatRate, months, includeVat]);

  const summary = `ราคารถ ${fmt(Number(carPrice) || 0)} บาท | เงินดาวน์ ${fmt(downAmount)} บาท | ยอดจัด ${fmt(res.loanAmount)} บาท | ผ่อน ${months} งวด ดอกเบี้ย ${flatRate}% -> ค่างวด ${fmt(res.monthlyInstallment)} บาท/เดือน`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางการเงิน (ราคารถใหม่ป้ายแดงมักรวม VAT 7% แล้ว ยกเว้นรถมือสองหรือเช่าซื้อบางสัญญาที่คิด VAT 7% บนค่างวด)
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="cl-price" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ราคารถยนต์ (บาท)</label>
            <input id="cl-price" type="number" min={0} value={carPrice} onChange={(e) => setCarPrice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="cl-down" className="text-xs font-medium text-slate-700 dark:text-slate-300">เงินดาวน์</label>
              <button
                type="button"
                onClick={() => setDownMode((m) => (m === 'percent' ? 'amount' : 'percent'))}
                className="text-[11px] font-medium text-teal-600 dark:text-teal-400 hover:underline"
              >
                สลับเป็น {downMode === 'percent' ? 'บาท' : '%'}
              </button>
            </div>
            <input id="cl-down" type="number" min={0} value={downValue} onChange={(e) => setDownValue(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
            <div className="text-[11px] text-slate-400 mt-0.5">คิดเป็น {fmt(downAmount)} บาท</div>
          </div>
          <div>
            <label htmlFor="cl-rate" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ดอกเบี้ย Flat Rate (% ต่อปี)</label>
            <input id="cl-rate" type="number" min={0} max={30} step={0.05} value={flatRate} onChange={(e) => setFlatRate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="cl-months" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ระยะเวลาผ่อน</label>
            <select id="cl-months" value={months} onChange={(e) => setMonths(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm">
              {[24, 36, 48, 60, 72, 84].map((m) => (
                <option key={m} value={m}>{m} เดือน ({m / 12} ปี)</option>
              ))}
            </select>
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input type="checkbox" checked={includeVat} onChange={(e) => setIncludeVat(e.target.checked)} className="accent-teal-600 rounded" />
          บวก VAT 7% บนค่างวด (กรณีซื้อรถมือสองหรือสัญญาเช่าซื้อที่ไม่รวม VAT)
        </label>

        <ResultBox title="สรุปยอดจัดไฟแนนซ์และค่างวดรถยนต์" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ค่างวดต่อเดือน</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.monthlyInstallment)} ฿</div>
              {includeVat && <div className="text-[11px] text-teal-600">รวม VAT {fmt(res.monthlyVat)} บ./เดือน</div>}
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ยอดจัดไฟแนนซ์</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.loanAmount)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ดอกเบี้ยรวมตลอดสัญญา</div>
              <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">{fmt(res.totalInterest)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ต้นทุนรวมทั้งหมด (รวมดาวน์)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.totalPaymentWithDown)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
