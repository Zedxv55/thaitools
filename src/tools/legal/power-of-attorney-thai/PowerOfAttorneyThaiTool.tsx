import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildPowerOfAttorney } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function PowerOfAttorneyThaiTool() {
  const tool = getToolBySlug('power-of-attorney-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [grantorName, setGrantorName] = useState('นายมอบอำนาจ แซ่ตั้ง');
  const [granteeName, setGranteeName] = useState('นางสาวรับมอบ ดำเนินการ');
  const [matterDescription, setMatterDescription] = useState('ยื่นเอกสารคำร้องและรับหนังสือรับรองแทนข้าพเจ้า ณ สำนักงานที่เกี่ยวข้อง');
  const [authorityType, setAuthorityType] = useState<'single' | 'multi'>('single');

  const docText = useMemo(
    () => buildPowerOfAttorney({ dateIso, grantorName, granteeName, matterDescription, authorityType }),
    [dateIso, grantorName, granteeName, matterDescription, authorityType],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="ป.พ.พ. ลักษณะตัวแทน (ม.797–ม.832) และบัญชีอากรแสตมป์ (มอบอำนาจครั้งเดียว 10 บาท / หลายครั้ง 30 บาท)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="poa-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่เขียนหนังสือ</label>
            <input id="poa-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="poa-type" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ขอบเขตจำนวนครั้งที่มอบอำนาจ</label>
            <select id="poa-type" value={authorityType} onChange={(e) => setAuthorityType(e.target.value as 'single' | 'multi')} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              <option value="single">มอบอำนาจกระทำการครั้งเดียว (อากรแสตมป์ 10 บาท)</option>
              <option value="multi">มอบอำนาจกระทำการหลายครั้ง (อากรแสตมป์ 30 บาท)</option>
            </select>
          </div>
          <div>
            <label htmlFor="poa-grantor" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อ-นามสกุล ผู้มอบอำนาจ</label>
            <input id="poa-grantor" type="text" value={grantorName} onChange={(e) => setGrantorName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="poa-grantee" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อ-นามสกุล ผู้รับมอบอำนาจ</label>
            <input id="poa-grantee" type="text" value={granteeName} onChange={(e) => setGranteeName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="poa-matter" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">รายละเอียดกิจการที่มอบอำนาจให้กระทำแทน</label>
            <textarea id="poa-matter" rows={2} value={matterDescription} onChange={(e) => setMatterDescription(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างหนังสือมอบอำนาจ"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'power-of-attorney-thai.txt')}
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
