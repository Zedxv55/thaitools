import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildPaymentReceiptVoucher } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function PaymentReceiptVoucherThaiTool() {
  const tool = getToolBySlug('payment-receipt-voucher-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [payerName, setPayerName] = useState('บริษัท ผู้ว่าจ้าง จำกัด');
  const [receiverName, setReceiverName] = useState('นายฟรีแลนซ์ รับเงิน');
  const [receiverIdMasked, setReceiverIdMasked] = useState('1-XXXX-XXXXX-XX-1');
  const [description, setDescription] = useState('ค่าจ้างออกแบบกราฟิกและสื่อประชาสัมพันธ์ งวดที่ 1');
  const [amountBaht, setAmountBaht] = useState(15000);
  const [paymentMethod, setPaymentMethod] = useState('โอนเงินพร้อมเพย์ / บัญชีธนาคาร');

  const docText = useMemo(
    () =>
      buildPaymentReceiptVoucher({
        dateIso,
        payerName,
        receiverName,
        receiverIdMasked,
        description,
        amountBaht,
        paymentMethod,
      }),
    [dateIso, payerName, receiverName, receiverIdMasked, description, amountBaht, paymentMethod],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="หลักฐานการจ่ายเงินประกอบการบันทึกบัญชีรายจ่ายและหักภาษี ณ ที่จ่าย กรมสรรพากร" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="rcp-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่รับเงิน</label>
            <input id="rcp-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="rcp-payer" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ผู้จ่ายเงิน / บริษัท</label>
            <input id="rcp-payer" type="text" value={payerName} onChange={(e) => setPayerName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="rcp-rec" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ผู้รับเงิน</label>
            <input id="rcp-rec" type="text" value={receiverName} onChange={(e) => setReceiverName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="rcp-id" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เลขอ้างอิงผู้รับเงิน (แนะนำใส่แบบย่อ)</label>
            <input id="rcp-id" type="text" value={receiverIdMasked} onChange={(e) => setReceiverIdMasked(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="rcp-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">จำนวนเงิน (บาท)</label>
            <input id="rcp-amt" type="number" min="0" step="100" value={amountBaht} onChange={(e) => setAmountBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="rcp-method" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วิธีการชำระเงิน</label>
            <input id="rcp-method" type="text" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="rcp-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">รายการค่าจ้าง / ค่าสินค้า</label>
            <input id="rcp-desc" type="text" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างใบสำคัญรับเงิน"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'payment-receipt-voucher.txt')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-medium"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              ดาวน์โหลด .TXT
            </button>
          }
        >
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
            {docText}
          </pre>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
