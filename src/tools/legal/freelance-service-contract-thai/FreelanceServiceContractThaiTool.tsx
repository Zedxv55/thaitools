import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildFreelanceServiceContract } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function FreelanceServiceContractThaiTool() {
  const tool = getToolBySlug('freelance-service-contract-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [clientName, setClientName] = useState('บริษัท ลูกค้าดี จำกัด');
  const [freelancerName, setFreelancerName] = useState('นายนักออกแบบ สร้างสรรค์');
  const [scopeOfWork, setScopeOfWork] = useState('ออกแบบหน้าเว็บไซต์ Landing Page จำนวน 5 หน้า พร้อมไฟล์ Figma และชุดภาพประกอบ');
  const [totalFeeBaht, setTotalFeeBaht] = useState(30000);
  const [deliverableDateIso, setDeliverableDateIso] = useState('2026-12-25');
  const [revisionLimit, setRevisionLimit] = useState(3);

  const docText = useMemo(
    () =>
      buildFreelanceServiceContract({
        dateIso,
        clientName,
        freelancerName,
        scopeOfWork,
        totalFeeBaht,
        deliverableDateIso,
        revisionLimit,
      }),
    [dateIso, clientName, freelancerName, scopeOfWork, totalFeeBaht, deliverableDateIso, revisionLimit],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="ป.พ.พ. ลักษณะจ้างทำของ (ม.587–ม.607) และ พ.ร.บ. ลิขสิทธิ์ (สิทธิในงานรับจ้าง)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="fl-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ทำสัญญา</label>
            <input id="fl-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fl-client" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อผู้ว่าจ้าง</label>
            <input id="fl-client" type="text" value={clientName} onChange={(e) => setClientName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fl-worker" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อผู้รับจ้าง (ฟรีแลนซ์)</label>
            <input id="fl-worker" type="text" value={freelancerName} onChange={(e) => setFreelancerName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fl-fee" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ค่าจ้างรวมทั้งสิ้น (บาท)</label>
            <input id="fl-fee" type="number" min="0" step="500" value={totalFeeBaht} onChange={(e) => setTotalFeeBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fl-due" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">กำหนดส่งมอบงาน</label>
            <input id="fl-due" type="date" value={deliverableDateIso} onChange={(e) => setDeliverableDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fl-rev" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">จำนวนครั้งแก้ไขงานฟรี (ครั้ง)</label>
            <input id="fl-rev" type="number" min="0" max="20" value={revisionLimit} onChange={(e) => setRevisionLimit(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="fl-scope" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ขอบเขตงานและรายการส่งมอบ (Scope of Work)</label>
            <textarea id="fl-scope" rows={2} value={scopeOfWork} onChange={(e) => setScopeOfWork(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างสัญญาจ้างทำของ / ฟรีแลนซ์"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'freelance-contract-thai.txt')}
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
