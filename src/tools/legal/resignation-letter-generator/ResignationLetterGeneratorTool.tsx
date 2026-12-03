import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildResignationLetter } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function ResignationLetterGeneratorTool() {
  const tool = getToolBySlug('resignation-letter-generator')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [recipientTitle, setRecipientTitle] = useState('ผู้จัดการฝ่ายทรัพยากรบุคคล');
  const [companyName, setCompanyName] = useState('บริษัท ตัวอย่าง จำกัด');
  const [employeeName, setEmployeeName] = useState('นายสมชาย ใจดี');
  const [position, setPosition] = useState('นักพัฒนาซอฟต์แวร์');
  const [department, setDepartment] = useState('เทคโนโลยีสารสนเทศ');
  const [lastWorkingDateIso, setLastWorkingDateIso] = useState('2027-01-02');
  const [reason, setReason] = useState('มีความประสงค์จะไปศึกษาต่อและพัฒนาศักยภาพในสายอาชีพ');

  const docText = useMemo(
    () =>
      buildResignationLetter({
        dateIso,
        recipientTitle,
        companyName,
        employeeName,
        position,
        department,
        lastWorkingDateIso,
        reason,
      }),
    [dateIso, recipientTitle, companyName, employeeName, position, department, lastWorkingDateIso, reason],
  );

  const handleDownload = () => {
    downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'resignation-letter-thai.txt');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="พ.ร.บ. คุ้มครองแรงงาน พ.ศ. 2541 (การบอกกล่าวลาออกล่วงหน้าก่อนวันจ่ายค่าจ้างอย่างน้อย 1 งวดหรือตามสัญญาจ้าง)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="resign-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่เขียนหนังสือ</label>
            <input id="resign-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-last" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันทำงานวันสุดท้าย</label>
            <input id="resign-last" type="date" value={lastWorkingDateIso} onChange={(e) => setLastWorkingDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-company" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อบริษัท / องค์กร</label>
            <input id="resign-company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-rec" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เรียน (ตำแหน่งผู้รับ)</label>
            <input id="resign-rec" type="text" value={recipientTitle} onChange={(e) => setRecipientTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-emp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อ-นามสกุลผู้ลาออก</label>
            <input id="resign-emp" type="text" value={employeeName} onChange={(e) => setEmployeeName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-pos" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ตำแหน่งงาน</label>
            <input id="resign-pos" type="text" value={position} onChange={(e) => setPosition(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="resign-dept" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">สังกัดแผนก / ฝ่าย</label>
            <input id="resign-dept" type="text" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="resign-reason" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เหตุผลการลาออก (แบบสุภาพ)</label>
            <input id="resign-reason" type="text" value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>

        <ResultBox
          title="ตัวอย่างหนังสือขอลาออกจากงาน"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={handleDownload}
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
