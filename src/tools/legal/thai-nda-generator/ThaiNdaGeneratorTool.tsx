import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildThaiNdaDocument } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function ThaiNdaGeneratorTool() {
  const tool = getToolBySlug('thai-nda-generator')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [disclosingParty, setDisclosingParty] = useState('บริษัท ก ข ค จำกัด');
  const [receivingParty, setReceivingParty] = useState('นายพัฒนา วิชาการ');
  const [purpose, setPurpose] = useState('การหารือร่วมพัฒนาซอฟต์แวร์และระบบฐานข้อมูลองค์กร');
  const [yearsDuration, setYearsDuration] = useState(3);
  const [isMutual, setIsMutual] = useState(true);

  const docText = useMemo(
    () => buildThaiNdaDocument({ dateIso, disclosingParty, receivingParty, purpose, yearsDuration, isMutual }),
    [dateIso, disclosingParty, receivingParty, purpose, yearsDuration, isMutual],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="หลักเสรีภาพในการทำสัญญาตามประมวลกฎหมายแพ่งและพาณิชย์ และ พ.ร.บ. ความลับทางการค้า พ.ศ. 2545" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="nda-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ทำสัญญา</label>
            <input id="nda-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="nda-p1" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">คู่สัญญาฝ่ายที่ 1 (ผู้เปิดเผย)</label>
            <input id="nda-p1" type="text" value={disclosingParty} onChange={(e) => setDisclosingParty(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="nda-p2" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">คู่สัญญาฝ่ายที่ 2 (ผู้รับข้อมูล)</label>
            <input id="nda-p2" type="text" value={receivingParty} onChange={(e) => setReceivingParty(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="nda-purpose" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วัตถุประสงค์การแลกเปลี่ยนข้อมูล</label>
            <input id="nda-purpose" type="text" value={purpose} onChange={(e) => setPurpose(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="nda-years" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ระยะเวลาผูกพัน (ปี)</label>
            <input id="nda-years" type="number" min="1" max="20" value={yearsDuration} onChange={(e) => setYearsDuration(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer">
          <input type="checkbox" checked={isMutual} onChange={(e) => setIsMutual(e.target.checked)} className="rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
          ใช้รูปแบบต่างฝ่ายต่างรักษาความลับ (Mutual NDA — ผูกพันทั้งสองฝ่าย)
        </label>
        <ResultBox
          title="ร่างสัญญารักษาความลับทางธุรกิจ (NDA)"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'nda-thai.txt')}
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
