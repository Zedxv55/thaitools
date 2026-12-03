import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildSimpleLoanAgreement } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { THAI_CIVIL_INTEREST_RATES } from '../../../utils/rates';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function SimpleLoanAgreementThaiTool() {
  const tool = getToolBySlug('simple-loan-agreement-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [lenderName, setLenderName] = useState('นายให้กู้ สุจริต');
  const [borrowerName, setBorrowerName] = useState('นางขอกู้ ซื่อตรง');
  const [amountBaht, setAmountBaht] = useState(50000);
  const [interestRatePercent, setInterestRatePercent] = useState(5);
  const [dueDateIso, setDueDateIso] = useState('2027-06-03');
  const [bankAccountInfo, setBankAccountInfo] = useState('ธนาคารกสิกรไทย เลขที่ 000-0-00000-0 ชื่อบัญชี นายให้กู้ สุจริต');

  const overCap = interestRatePercent > THAI_CIVIL_INTEREST_RATES.maxContractLoanRatePercent;
  const docText = useMemo(
    () =>
      buildSimpleLoanAgreement({
        dateIso,
        lenderName,
        borrowerName,
        amountBaht,
        interestRatePercent,
        dueDateIso,
        bankAccountInfo,
      }),
    [dateIso, lenderName, borrowerName, amountBaht, interestRatePercent, dueDateIso, bankAccountInfo],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="ป.พ.พ. ม.653 (กู้เกิน 2,000 บาทต้องมีหลักฐานเป็นหนังสือ), ม.654 (ดอกเบี้ยไม่เกิน 15%/ปี) และอากรแสตมป์" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="loan-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ทำสัญญา</label>
            <input id="loan-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="loan-lender" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อ-สกุล ผู้ให้กู้</label>
            <input id="loan-lender" type="text" value={lenderName} onChange={(e) => setLenderName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="loan-borrower" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อ-สกุล ผู้กู้</label>
            <input id="loan-borrower" type="text" value={borrowerName} onChange={(e) => setBorrowerName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="loan-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ยอดเงินกู้ (บาท)</label>
            <input id="loan-amt" type="number" min="0" step="500" value={amountBaht} onChange={(e) => setAmountBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="loan-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ดอกเบี้ยต่อปี (% สูงสุด 15%)</label>
            <input id="loan-rate" type="number" min="0" max="30" step="0.5" value={interestRatePercent} onChange={(e) => setInterestRatePercent(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="loan-due" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">กำหนดชำระคืนทั้งหมด</label>
            <input id="loan-due" type="date" value={dueDateIso} onChange={(e) => setDueDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="loan-bank" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">บัญชีธนาคารสำหรับรับชำระคืน</label>
            <input id="loan-bank" type="text" value={bankAccountInfo} onChange={(e) => setBankAccountInfo(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>

        {overCap && (
          <div className="rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3 text-xs font-medium text-rose-800 dark:text-rose-200">
            คำเตือน: ดอกเบี้ยเกินร้อยละ 15 ต่อปีอาจขัดต่อ พ.ร.บ. ห้ามเรียกดอกเบี้ยเกินอัตรา พ.ศ. 2560 และ ป.พ.พ. ม.654 ทำให้ข้อตกลงดอกเบี้ยตกเป็นโมฆะ
          </div>
        )}

        <ResultBox
          title="ร่างสัญญากู้ยืมเงินพร้อมตัวหนังสือบาทไทย"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'loan-agreement-thai.txt')}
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
