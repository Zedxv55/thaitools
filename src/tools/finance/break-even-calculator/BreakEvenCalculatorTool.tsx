import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateBreakEven } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function BreakEvenCalculatorTool() {
  const tool = getToolBySlug('break-even-calculator')!;
  const [fixedCost, setFixedCost] = useState<string>('50000');
  const [variableCost, setVariableCost] = useState<string>('65');
  const [sellingPrice, setSellingPrice] = useState<string>('149');

  const computed = useMemo(() => {
    try {
      const res = calculateBreakEven(
        Number(fixedCost) || 0,
        Number(variableCost) || 0,
        Number(sellingPrice) || 0,
      );
      return { res, error: null as string | null };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง' };
    }
  }, [fixedCost, variableCost, sellingPrice]);

  const summary = computed.res
    ? `ต้นทุนคงที่ ${fmt(Number(fixedCost) || 0)} บาท | กำไรส่วนเกินต่อชิ้น ${fmt(computed.res.contributionMarginPerUnit)} บาท | จุดคุ้มทุน ${computed.res.breakEvenUnits.toLocaleString('th-TH')} ชิ้น (ยอดขาย ${fmt(computed.res.breakEvenRevenue)} บาท)`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="be-fc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ต้นทุนคงที่ต่อเดือน (บาท เช่น ค่าเช่า/เงินเดือน)
            </label>
            <input id="be-fc" type="number" min={0} value={fixedCost} onChange={(e) => setFixedCost(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="be-vc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ต้นทุนผันแปรต่อชิ้น (บาท เช่น ค่าวัตถุดิบ/ค่าส่ง)
            </label>
            <input id="be-vc" type="number" min={0} value={variableCost} onChange={(e) => setVariableCost(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="be-sp" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ราคาขายต่อชิ้น (บาท)
            </label>
            <input id="be-sp" type="number" min={0} value={sellingPrice} onChange={(e) => setSellingPrice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ErrorBox message={computed.error} />

        {computed.res && (
          <ResultBox title="ผลคำนวณจุดคุ้มทุน (Break-Even Point)" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
                <div className="text-xs text-teal-700 dark:text-teal-300">ต้องขายอย่างน้อย (จุดคุ้มทุน)</div>
                <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">
                  {computed.res.breakEvenUnits.toLocaleString('th-TH')} ชิ้น
                </div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">ยอดขายที่จุดคุ้มทุน</div>
                <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(computed.res.breakEvenRevenue)} ฿</div>
              </div>
              <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
                <div className="text-xs text-slate-500">กำไรส่วนเกินต่อชิ้น (Contribution Margin)</div>
                <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">{fmt(computed.res.contributionMarginPerUnit)} ฿</div>
              </div>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
