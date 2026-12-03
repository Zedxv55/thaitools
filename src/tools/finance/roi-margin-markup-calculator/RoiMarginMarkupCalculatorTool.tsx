import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateRoiAndMargin } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function RoiMarginMarkupCalculatorTool() {
  const tool = getToolBySlug('roi-margin-markup-calculator')!;
  const [cost, setCost] = useState<string>('1000');
  const [revenue, setRevenue] = useState<string>('1500');

  const res = useMemo(() => {
    return calculateRoiAndMargin(Number(cost) || 0, Number(revenue) || 0);
  }, [cost, revenue]);

  const summary = `ต้นทุน ${fmt(Number(cost) || 0)} บาท | ราคาขาย/มูลค่า ${fmt(Number(revenue) || 0)} บาท | กำไร ${fmt(res.profit)} บาท | ROI ${res.roiPercent.toFixed(2)}% | Gross Margin ${res.grossMarginPercent.toFixed(2)}% | Markup ${res.markupPercent.toFixed(2)}%`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="roi-cost" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ต้นทุนรวม / เงินลงทุน (บาท)
            </label>
            <input id="roi-cost" type="number" min={0} value={cost} onChange={(e) => setCost(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="roi-rev" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ราคาขาย / มูลค่าผลตอบแทนรวม (บาท)
            </label>
            <input id="roi-rev" type="number" min={0} value={revenue} onChange={(e) => setRevenue(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <ResultBox title="ผลวิเคราะห์ ROI, Margin และ Markup" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">{res.profit >= 0 ? 'กำไรสุทธิ' : 'ขาดทุนสุทธิ'}</div>
              <div className={`mt-1 text-2xl font-bold ${res.profit >= 0 ? 'text-teal-800 dark:text-teal-200' : 'text-rose-600'}`}>{fmt(res.profit)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ROI (ผลตอบแทนต่อทุน)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.roiPercent.toFixed(2)}%</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Gross Margin (% กำไรจากยอดขาย)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.grossMarginPercent.toFixed(2)}%</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">Markup (% บวกเพิ่มจากทุน)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.markupPercent.toFixed(2)}%</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
