import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { VAT_REFUND_THAILAND_RULES } from '../../../utils/rates';
import { calculateThailandVatRefund } from '../../../utils/travelUtils';

export default function VatRefundTouristCalculatorTool() {
  const tool = getToolBySlug('vat-refund-tourist-calculator')!;
  const [receiptsInput, setReceiptsInput] = useState('3500\n4200\n1500\n6800');

  const receipts = useMemo(
    () =>
      receiptsInput
        .split(/[\n,;]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0),
    [receiptsInput],
  );

  const res = useMemo(() => calculateThailandVatRefund(receipts), [receipts]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-3">
          <label htmlFor="vat-receipts-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
            กรอกยอดใบเสร็จแต่ละใบ/ร้านต่อวัน (บาท) — แยกบรรทัดหรือจุลภาค
          </label>
          <textarea
            id="vat-receipts-input"
            rows={4}
            value={receiptsInput}
            onChange={(e) => setReceiptsInput(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm font-mono-code"
          />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            เกณฑ์อ้างอิง: {VAT_REFUND_THAILAND_RULES.source} (อัปเดต {VAT_REFUND_THAILAND_RULES.updatedAt}) — ต้องซื้อสินค้าจากร้านค้าที่มีป้าย VAT REFUND FOR TOURISTS ขั้นต่ำ {VAT_REFUND_THAILAND_RULES.minPurchasePerStorePerDayBaht.toLocaleString('th-TH')} บาทต่อร้านต่อวัน และมียอดรวมตั้งแต่ {VAT_REFUND_THAILAND_RULES.minTotalClaimBaht.toLocaleString('th-TH')} บาทขึ้นไป
          </p>
        </div>

        <ResultBox
          title="สรุปสิทธิ์และประมาณการเงินคืนภาษี (VAT Refund)"
          copyText={`ยอดเข้าเกณฑ์: ${res.eligibleTotalBaht} บาท | VAT 7% ในราคา: ${res.vatIncluded7PercentBaht} บาท | ประมาณการเงินคืนสุทธิ: ${res.estimatedRefundMinBaht} - ${res.estimatedRefundMaxBaht} บาท`}
        >
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">ยอดรวมบิลที่เข้าเกณฑ์ (≥ 2,000 ฿)</p>
                <p className="text-lg font-bold">{res.eligibleTotalBaht.toLocaleString('th-TH')} ฿</p>
              </div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500">VAT 7% ที่แฝงในสินค้า</p>
                <p className="text-lg font-bold">{res.vatIncluded7PercentBaht.toLocaleString('th-TH')} ฿</p>
              </div>
              <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3 border border-teal-200 dark:border-teal-800">
                <p className="text-xs text-teal-700 dark:text-teal-300">ประมาณการเงินคืนสุทธิ</p>
                <p className="text-lg font-bold text-teal-800 dark:text-teal-200">
                  {res.isClaimEligible
                    ? `${res.estimatedRefundMinBaht.toLocaleString('th-TH')} – ${res.estimatedRefundMaxBaht.toLocaleString('th-TH')} ฿`
                    : '0 ฿ (ยังไม่ถึงเกณฑ์)'}
                </p>
              </div>
            </div>
            {res.ineligibleReceipts.length > 0 && (
              <p className="text-xs text-amber-700 dark:text-amber-300">
                หมายเหตุ: มีใบเสร็จ {res.ineligibleReceipts.length} ใบ ({res.ineligibleReceipts.join(', ')} บาท) ที่ยอดต่ำกว่า 2,000 บาทต่อร้านต่อวัน จึงไม่ถูกนับรวมในสิทธิ์ขอคืน
              </p>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
