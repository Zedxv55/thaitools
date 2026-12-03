import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildPdpaPrivacyNotice } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function PdpaPrivacyNoticeGeneratorTool() {
  const tool = getToolBySlug('pdpa-privacy-notice-generator')!;
  const [orgName, setOrgName] = useState('ร้านค้าออนไลน์ ตัวอย่าง');
  const [contactEmail, setContactEmail] = useState('privacy@example.com');
  const [collectedData, setCollectedData] = useState('ชื่อ-นามสกุล ที่อยู่จัดส่ง เบอร์โทรศัพท์ และอีเมล');
  const [purposes, setPurposes] = useState('การยืนยันคำสั่งซื้อ จัดส่งสินค้า ออกใบเสร็จ และติดต่อบริการหลังการขาย');
  const [retentionYears, setRetentionYears] = useState(5);

  const docText = useMemo(
    () => buildPdpaPrivacyNotice({ orgName, contactEmail, collectedData, purposes, retentionYears }),
    [orgName, contactEmail, collectedData, purposes, retentionYears],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA มาตรา 23 และสิทธิเจ้าของข้อมูล ม.30–ม.36)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pdpa-org" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อองค์กร / เว็บไซต์ / ร้านค้า</label>
            <input id="pdpa-org" type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="pdpa-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">อีเมลติดต่อ DPO / เจ้าหน้าที่</label>
            <input id="pdpa-email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="pdpa-ret" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ระยะเวลาจัดเก็บข้อมูล (ปี)</label>
            <input id="pdpa-ret" type="number" min="1" max="20" value={retentionYears} onChange={(e) => setRetentionYears(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="pdpa-data" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ประเภทข้อมูลส่วนบุคคลที่จัดเก็บ</label>
            <input id="pdpa-data" type="text" value={collectedData} onChange={(e) => setCollectedData(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="pdpa-purp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วัตถุประสงค์ในการประมวลผลข้อมูล</label>
            <input id="pdpa-purp" type="text" value={purposes} onChange={(e) => setPurposes(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างประกาศนโยบายความเป็นส่วนตัว (PDPA Privacy Notice)"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'pdpa-privacy-notice-thai.txt')}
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
