import { useEffect, useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ResultBox, ToolLayout } from '../../../components/shared';
import { buildVCardPayload } from '../../../utils/seoWebUtils';

export default function QrVcardGeneratorTool() {
  const tool = getToolBySlug('qr-vcard-generator')!;
  const [form, setForm] = useState({
    firstName: 'สมชาย',
    lastName: 'ใจดี',
    organization: 'บริษัท ไทยทูลส์ จำกัด',
    title: 'Senior Product Manager',
    phone: '081-234-5678',
    email: 'zeetosit@gmail.com',
    website: 'https://thaitools.example.com',
    address: 'กรุงเทพมหานคร ประเทศไทย',
  });
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const vcard = useMemo(() => buildVCardPayload(form), [form]);

  useEffect(() => {
    let active = true;
    void (async () => {
      const QRCode = (await import('qrcode')).default;
      const url = await QRCode.toDataURL(vcard, { width: 380, margin: 2 });
      if (active) setQrDataUrl(url);
    })();
    return () => {
      active = false;
    };
  }, [vcard]);

  const update = (k: keyof typeof form, v: string) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="vc-fn" className="block text-xs font-medium mb-1">ชื่อจริง *</label>
            <input id="vc-fn" type="text" value={form.firstName} onChange={(e) => update('firstName', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-ln" className="block text-xs font-medium mb-1">นามสกุล</label>
            <input id="vc-ln" type="text" value={form.lastName} onChange={(e) => update('lastName', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-org" className="block text-xs font-medium mb-1">บริษัท / องค์กร</label>
            <input id="vc-org" type="text" value={form.organization} onChange={(e) => update('organization', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-title" className="block text-xs font-medium mb-1">ตำแหน่งงาน</label>
            <input id="vc-title" type="text" value={form.title} onChange={(e) => update('title', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-phone" className="block text-xs font-medium mb-1">เบอร์โทรศัพท์</label>
            <input id="vc-phone" type="tel" value={form.phone} onChange={(e) => update('phone', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-email" className="block text-xs font-medium mb-1">อีเมล</label>
            <input id="vc-email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-web" className="block text-xs font-medium mb-1">เว็บไซต์</label>
            <input id="vc-web" type="url" value={form.website} onChange={(e) => update('website', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="vc-addr" className="block text-xs font-medium mb-1">ที่อยู่</label>
            <input id="vc-addr" type="text" value={form.address} onChange={(e) => update('address', e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-5 items-start">
          {qrDataUrl && (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <img src={qrDataUrl} alt="QR Code นามบัตร vCard" className="h-52 w-52 rounded-lg" />
              <DownloadButton dataUrl={qrDataUrl} filename="vcard-qr.png" label="ดาวน์โหลด QR นามบัตร" className="w-full" />
            </div>
          )}
          <ResultBox
            title="ข้อมูล vCard 3.0"
            value={vcard}
            mono
            actions={
              <DownloadButton
                blob={new Blob([vcard], { type: 'text/vcard;charset=utf-8' })}
                filename="contact.vcf"
                label="โหลดไฟล์ .vcf"
                variant="secondary"
              />
            }
          />
        </div>
      </div>
    </ToolLayout>
  );
}
