import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { calculateVatAndDiscount } from '../../../utils/calculators';

function formatMoney(n: number): string {
  return n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function VatDiscountCalculatorTool() {
  const tool = getToolBySlug('vat-discount-calculator')!;
  const [amountInput, setAmountInput] = useState<string>('1000');
  const [vatRateInput, setVatRateInput] = useState<string>('7');
  const [mode, setMode] = useState<'exclude_vat' | 'include_vat'>('exclude_vat');
  const [discountType, setDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [discountInput, setDiscountInput] = useState<string>('0');

  const outcome = useMemo(() => {
    const amount = Number(amountInput);
    const vatRate = Number(vatRateInput);
    const discountValue = Number(discountInput || '0');

    if (amountInput.trim() === '' || Number.isNaN(amount)) {
      return { data: null, error: 'กรุณากรอกจำนวนเงินตั้งต้น' };
    }
    if (Number.isNaN(vatRate) || Number.isNaN(discountValue)) {
      return { data: null, error: 'กรุณากรอกตัวเลขที่ถูกต้อง' };
    }

    try {
      const data = calculateVatAndDiscount({
        amount,
        vatRate,
        mode,
        discountType,
        discountValue,
      });
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง' };
    }
  }, [amountInput, vatRateInput, mode, discountType, discountInput]);

  const summaryText = outcome.data
    ? `ราคาตั้งต้น: ${formatMoney(outcome.data.originalAmount)} บาท\nส่วนลด: -${formatMoney(
        outcome.data.discountAmount,
      )} บาท\nมูลค่าก่อน VAT: ${formatMoney(outcome.data.priceBeforeVat)} บาท\nVAT ${vatRateInput}%: ${formatMoney(
        outcome.data.vatAmount,
      )} บาท\nยอดรวมสุทธิ: ${formatMoney(outcome.data.grandTotal)} บาท`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode('exclude_vat')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'exclude_vat'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            ยังไม่รวม VAT (บวกเพิ่ม {vatRateInput || 7}%)
          </button>
          <button
            type="button"
            onClick={() => setMode('include_vat')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'include_vat'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            รวม VAT แล้ว (ถอดแยก VAT)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="vat-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              จำนวนเงินตั้งต้น (บาท)
            </label>
            <input
              id="vat-amount"
              type="number"
              min={0}
              step="any"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="vat-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              อัตรา VAT (%)
            </label>
            <input
              id="vat-rate"
              type="number"
              min={0}
              max={100}
              step="0.5"
              value={vatRateInput}
              onChange={(e) => setVatRateInput(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="discount-value" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ส่วนลด ({discountType === 'percent' ? '%' : 'บาท'})
            </label>
            <div className="flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden bg-white dark:bg-slate-950">
              <input
                id="discount-value"
                type="number"
                min={0}
                step="any"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-full px-3 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white bg-transparent focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setDiscountType((t) => (t === 'percent' ? 'fixed' : 'percent'))}
                aria-label="สลับหน่วยส่วนลด"
                className="border-l border-slate-300 dark:border-slate-700 px-3 text-xs font-semibold text-teal-700 dark:text-teal-400 hover:bg-slate-50 dark:hover:bg-slate-800 shrink-0"
              >
                {discountType === 'percent' ? '%' : 'บาท'}
              </button>
            </div>
          </div>
        </div>

        <ErrorBox message={outcome.error} />

        {outcome.data && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">สรุปยอดการคำนวณ</h3>
              <CopyButton text={summaryText} label="คัดลอกสรุปยอด" size="sm" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">มูลค่าสินค้าก่อน VAT</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {formatMoney(outcome.data.priceBeforeVat)} <span className="text-sm font-normal">บาท</span>
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">ภาษีมูลค่าเพิ่ม (VAT {vatRateInput}%)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                  {formatMoney(outcome.data.vatAmount)} <span className="text-sm font-normal">บาท</span>
                </p>
              </div>

              <div className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/70 dark:bg-teal-950/30 p-4">
                <p className="text-xs font-medium text-teal-800 dark:text-teal-300">ยอดรวมสุทธิ (Grand Total)</p>
                <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-300">
                  {formatMoney(outcome.data.grandTotal)} <span className="text-sm font-normal">บาท</span>
                </p>
              </div>
            </div>

            {outcome.data.discountAmount > 0 && (
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 tabular-nums">
                ประหยัดจากส่วนลด: <strong>{formatMoney(outcome.data.discountAmount)} บาท</strong> (จากราคาเดิม{' '}
                {formatMoney(outcome.data.originalAmount)} บาท)
              </p>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
