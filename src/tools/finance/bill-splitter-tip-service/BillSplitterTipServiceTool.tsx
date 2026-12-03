import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateBillSplit } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function BillSplitterTipServiceTool() {
  const tool = getToolBySlug('bill-splitter-tip-service')!;
  const [subtotal, setSubtotal] = useState<string>('1200');
  const [serviceCharge, setServiceCharge] = useState<string>('10');
  const [vatPercent, setVatPercent] = useState<string>('7');
  const [tipAmount, setTipAmount] = useState<string>('0');
  const [peopleCount, setPeopleCount] = useState<string>('4');

  const res = useMemo(() => {
    return calculateBillSplit({
      subtotal: Number(subtotal) || 0,
      serviceChargePercent: Number(serviceCharge) || 0,
      vatPercent: Number(vatPercent) || 0,
      tipAmount: Number(tipAmount) || 0,
      peopleCount: Math.max(1, Number(peopleCount) || 1),
    });
  }, [subtotal, serviceCharge, vatPercent, tipAmount, peopleCount]);

  const summary = `ค่าอาหาร ${fmt(Number(subtotal) || 0)} บ. + Service ${serviceCharge}% (${fmt(res.serviceCharge)} บ.) + VAT ${vatPercent}% (${fmt(res.vatAmount)} บ.) + ทิป ${fmt(Number(tipAmount) || 0)} บ. = รวม ${fmt(res.grandTotal)} บาท | หาร ${peopleCount} คน ตกคนละ ${fmt(res.perPerson)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div>
            <label htmlFor="bs-sub" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ยอดค่าอาหาร (บาท)</label>
            <input id="bs-sub" type="number" min={0} value={subtotal} onChange={(e) => setSubtotal(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bs-sc" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Service Charge (%)</label>
            <input id="bs-sc" type="number" min={0} max={30} value={serviceCharge} onChange={(e) => setServiceCharge(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bs-vat" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">VAT (%)</label>
            <input id="bs-vat" type="number" min={0} max={20} value={vatPercent} onChange={(e) => setVatPercent(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bs-tip" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ทิปเพิ่มเติม (บาท)</label>
            <input id="bs-tip" type="number" min={0} value={tipAmount} onChange={(e) => setTipAmount(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bs-ppl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนคนหาร</label>
            <input id="bs-ppl" type="number" min={1} max={100} value={peopleCount} onChange={(e) => setPeopleCount(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ยอดจ่ายรวมและยอดหารต่อคน" actions={<CopyButton text={summary} label="คัดลอกส่งเข้ากลุ่มแชต" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ตกคนละ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.perPerson)} ฿</div>
              <div className="text-[11px] text-teal-600 mt-0.5">ปัดขึ้นกลม ๆ {Math.ceil(res.perPerson)} ฿/คน</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ยอดรวมสุทธิทั้งหมด</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.grandTotal)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Service Charge ({serviceCharge}%)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.serviceCharge)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">VAT ({vatPercent}%)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.vatAmount)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
