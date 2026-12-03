import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { COUNTRY_CODES_LIST, formatE164PhoneNumber } from '../../../utils/internationalUtils';

export default function InternationalDialFormatterTool() {
  const tool = getToolBySlug('international-dial-formatter')!;
  const [dialCode, setDialCode] = useState('+66');
  const [rawPhone, setRawPhone] = useState('081-234-5678');

  const res = useMemo(() => formatE164PhoneNumber(rawPhone, dialCode), [rawPhone, dialCode]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="dial-country" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">รหัสประเทศ (Country Dial Code)</label>
            <select id="dial-country" value={dialCode} onChange={(e) => setDialCode(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              {COUNTRY_CODES_LIST.map((c) => (
                <option key={c.iso2} value={c.dial}>{c.nameTh} ({c.dial})</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="dial-raw" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เบอร์โทรศัพท์ในประเทศ (มีหรือไม่มี 0 นำหน้าก็ได้)</label>
            <input id="dial-raw" type="tel" value={rawPhone} onChange={(e) => setRawPhone(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title="เบอร์โทรรูปแบบมาตรฐานสากล E.164"
          copyText={`${res.e164} (${res.readable})`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
              <div className="text-xs text-teal-800 dark:text-teal-300">รูปแบบ E.164 (ใช้ในฟอร์ม/API)</div>
              <div className="font-mono text-xl font-bold text-teal-700 dark:text-teal-400">{res.e164}</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500">รูปแบบอ่านง่าย (Readable)</div>
              <div className="font-mono text-lg font-bold text-slate-900 dark:text-white">{res.readable}</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500">ลิงก์โทรออกเว็บ (tel URI)</div>
              <div className="font-mono text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">{res.telUri}</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
