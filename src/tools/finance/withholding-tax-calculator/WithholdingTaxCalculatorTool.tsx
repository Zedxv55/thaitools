import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateWithholdingTax, type WithholdingMode } from '../../../utils/financeUtils';
import { THAI_STATUTORY_YEAR_BE, WITHHOLDING_TAX_PRESETS } from '../../../utils/rates';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function WithholdingTaxCalculatorTool() {
  const tool = getToolBySlug('withholding-tax-calculator')!;
  const [amount, setAmount] = useState<string>('10000');
  const [ratePercent, setRatePercent] = useState<string>('3');
  const [mode, setMode] = useState<WithholdingMode>('deduct');

  const result = useMemo(() => {
    return calculateWithholdingTax(Number(amount) || 0, Number(ratePercent) || 0, mode);
  }, [amount, ratePercent, mode]);

  const summary = `ยอดตั้งต้น ${fmt(result.baseAmount)} บาท | อัตราหัก ${ratePercent}% | ภาษีหัก ณ ที่จ่าย ${fmt(result.taxAmount)} บาท | ยอดจ่ายสุทธิ ${fmt(result.netPayToRecipient)} บาท | ยอดเงินได้ใน 50 ทวิ ${fmt(result.certificateIncomeAmount)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมาย (อ้างอิงหลักเกณฑ์กรมสรรพากร พ.ศ. {THAI_STATUTORY_YEAR_BE})
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="wht-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              จำนวนเงิน (บาท, ไม่รวม VAT)
            </label>
            <input
              id="wht-amount"
              type="number"
              min={0}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="wht-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              อัตราภาษีหัก ณ ที่จ่าย (%)
            </label>
            <input
              id="wht-rate"
              type="number"
              min={0}
              max={50}
              step={0.5}
              value={ratePercent}
              onChange={(e) => setRatePercent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="wht-mode" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เงื่อนไขการหักภาษี
            </label>
            <select
              id="wht-mode"
              value={mode}
              onChange={(e) => setMode(e.target.value as WithholdingMode)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            >
              <option value="deduct">หัก ณ ที่จ่ายปกติ (ผู้รับถูกหัก)</option>
              <option value="pay-once">ผู้จ่ายออกภาษีให้ครั้งเดียว</option>
              <option value="pay-forever">ผู้จ่ายออกภาษีให้ตลอดไป (Gross-up)</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {WITHHOLDING_TAX_PRESETS.map((p) => (
            <button
              key={p.rate}
              type="button"
              onClick={() => setRatePercent(String(p.rate))}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
                Number(ratePercent) === p.rate
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <ResultBox title="สรุปยอดภาษีหัก ณ ที่จ่าย (หนังสือรับรอง 50 ทวิ)" actions={<CopyButton text={summary} label="คัดลอกผลลัพธ์" />}>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ยอดจ่ายสุทธิให้ผู้รับ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(result.netPayToRecipient)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ภาษีหัก ณ ที่จ่ายที่ต้องนำส่ง (ภ.ง.ด.3/53)</div>
              <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">{fmt(result.taxAmount)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">จำนวนเงินที่จ่าย (กรอกใน 50 ทวิ)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(result.certificateIncomeAmount)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
