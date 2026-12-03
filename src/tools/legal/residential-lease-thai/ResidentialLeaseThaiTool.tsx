import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { buildResidentialLeaseDocument } from '../../../utils/legalUtils';
import { downloadBlob } from '../../../utils/fileUtils';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function ResidentialLeaseThaiTool() {
  const tool = getToolBySlug('residential-lease-thai')!;
  const [dateIso, setDateIso] = useState('2026-12-03');
  const [landlordName, setLandlordName] = useState('นางเจ้าของ ห้องชุด');
  const [tenantName, setTenantName] = useState('นายผู้เช่า พักอาศัย');
  const [propertyAddress, setPropertyAddress] = useState('ห้องชุดเลขที่ 88/12 ชั้น 9 อาคารสุขใจ แขวงลาดพร้าว กรุงเทพฯ');
  const [monthlyRentBaht, setMonthlyRentBaht] = useState(12000);
  const [depositBaht, setDepositBaht] = useState(24000);
  const [leaseMonths, setLeaseMonths] = useState(12);
  const [startDateIso, setStartDateIso] = useState('2027-01-01');

  const docText = useMemo(
    () =>
      buildResidentialLeaseDocument({
        dateIso,
        landlordName,
        tenantName,
        propertyAddress,
        monthlyRentBaht,
        depositBaht,
        leaseMonths,
        startDateIso,
      }),
    [dateIso, landlordName, tenantName, propertyAddress, monthlyRentBaht, depositBaht, leaseMonths, startDateIso],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source="ป.พ.พ. ลักษณะเช่าทรัพย์ (ม.537–ม.571) และประกาศ สคบ. เรื่องธุรกิจให้เช่าอาคารเพื่ออยู่อาศัย (กรณีผู้ประกอบธุรกิจ)" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="lease-date" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันที่ทำสัญญา</label>
            <input id="lease-date" type="date" value={dateIso} onChange={(e) => setDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-start" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันเริ่มเข้าอยู่</label>
            <input id="lease-start" type="date" value={startDateIso} onChange={(e) => setStartDateIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-landlord" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อผู้ให้เช่า</label>
            <input id="lease-landlord" type="text" value={landlordName} onChange={(e) => setLandlordName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-tenant" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อผู้เช่า</label>
            <input id="lease-tenant" type="text" value={tenantName} onChange={(e) => setTenantName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="lease-addr" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ที่ตั้งบ้าน / ห้องชุดที่ให้เช่า</label>
            <input id="lease-addr" type="text" value={propertyAddress} onChange={(e) => setPropertyAddress(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-rent" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ค่าเช่าต่อเดือน (บาท)</label>
            <input id="lease-rent" type="number" min="0" step="500" value={monthlyRentBaht} onChange={(e) => setMonthlyRentBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-dep" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เงินประกันความเสียหาย (บาท)</label>
            <input id="lease-dep" type="number" min="0" step="500" value={depositBaht} onChange={(e) => setDepositBaht(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="lease-months" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ระยะเวลาสัญญา (เดือน)</label>
            <input id="lease-months" type="number" min="1" max="36" value={leaseMonths} onChange={(e) => setLeaseMonths(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="ร่างสัญญาเช่าที่อยู่อาศัย / ห้องชุด"
          copyText={docText}
          actions={
            <button
              type="button"
              onClick={() => downloadBlob(new Blob([docText], { type: 'text/plain;charset=utf-8' }), 'residential-lease-thai.txt')}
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
