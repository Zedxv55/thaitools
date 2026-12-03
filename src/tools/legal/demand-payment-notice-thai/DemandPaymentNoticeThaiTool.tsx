import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildDemandPaymentNotice } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function DemandPaymentNoticeThaiTool() {
  const tool = getToolBySlug('demand-payment-notice-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [creditorName, setCreditorName] = useState('นายเจ้าหนี้ รักษาสิทธิ์');
  const [debtorName, setDebtorName] = useState('นายลูกหนี้ ผิดนัด');
  const [debtBasis, setDebtBasis] = useState('ทำสัญญากู้ยืมเงินฉบับลงวันที่ 1 มีนาคม 2569');
  const [amountBaht, setAmountBaht] = useState(35000);
  const [graceDays, setGraceDays] = useState(7);
  const [contactInfo, setContactInfo] = useState('โทร 08X-XXX-XXXX หรือโอนเข้าบัญชีธนาคารกรุงไทย เลขที่ XXX-X-XXXXX-X');

  const docText = useMemo(
    () => buildDemandPaymentNotice({ dateIso, creditorName, debtorName, debtBasis, amountBaht, graceDays, contactInfo }),
    [dateIso, creditorName, debtorName, debtBasis, amountBaht, graceDays, contactInfo],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="การบอกกล่าวทวงถามก่อนบังคับสิทธิเรียกร้อง (ป.พ.พ. ม.204 และ พ.ร.บ. การทวงถามหนี้ พ.ศ. 2558 — ห้ามใช้ถ้อยคำข่มขู่หรือหมิ่นประมาท)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="dm-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ออกหนังสือ</label>
            <input id="dm-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="dm-cred" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อเจ้าหนี้ผู้บอกกล่าว</label>
            <input id="dm-cred" type="text" value={creditorName} onChange={(e) => setCreditorName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="dm-debt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อผู้รับหนังสือ (ลูกหนี้)</label>
            <input id="dm-debt" type="text" value={debtorName} onChange={(e) => setDebtorName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="dm-basis" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">มูลหนี้ / ที่มาของยอดค้างชำระ</label>
            <input id="dm-basis" type="text" value={debtBasis} onChange={(e) => setDebtBasis(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="dm-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ยอดเงินค้างชำระ (บาท)</label>
            <input id="dm-amt" type="number" min="0" step="100" value={amountBaht} onChange={(e) => setAmountBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="dm-days" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ให้เวลาชำระภายใน (วัน)</label>
            <input id="dm-days" type="number" min="3" max="60" value={graceDays} onChange={(e) => setGraceDays(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="dm-contact" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ช่องทางติดต่อ / ชำระหนี้</label>
            <input id="dm-contact" type="text" value={contactInfo} onChange={(e) => setContactInfo(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างหนังสือบอกกล่าวทวงถามให้ชำระหนี้"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'demand-payment-notice.txt')}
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
