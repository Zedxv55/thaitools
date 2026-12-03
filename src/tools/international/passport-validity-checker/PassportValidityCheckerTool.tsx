import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { checkPassportValidity } from '../../../utils/internationalUtils';

export default function PassportValidityCheckerTool() {
  const tool = getToolBySlug('passport-validity-checker')!;
  const [expiryIso, setExpiryIso] = useState('2027-08-15');
  const [returnIso, setReturnIso] = useState('2026-12-28');
  const [minMonths, setMinMonths] = useState(6);

  const res = useMemo(() => {
    try {
      return checkPassportValidity(expiryIso, returnIso, minMonths);
    } catch {
      return null;
    }
  }, [expiryIso, returnIso, minMonths]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pp-exp" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันหมดอายุบนหน้าพาสปอร์ต</label>
            <input id="pp-exp" type="date" value={expiryIso} onChange={(e) => setExpiryIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="pp-ret" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">วันเดินทางกลับถึงไทย (หรือวันออก)</label>
            <input id="pp-ret" type="date" value={returnIso} onChange={(e) => setReturnIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="pp-rule" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เกณฑ์อายุขั้นต่ำของประเทศปลายทาง</label>
            <select id="pp-rule" value={minMonths} onChange={(e) => setMinMonths(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              <option value={6}>เกณฑ์สากลทั่วไป (6 เดือน)</option>
              <option value={3}>กลุ่มเชงเก้น EU (3 เดือนหลังวันกลับ)</option>
            </select>
          </div>
        </div>
        {res && (
          <ResultBox
            title="ผลการตรวจสอบอายุหนังสือเดินทาง (Passport Validity)"
            copyText={`วันหมดอายุ ${expiryIso} | วันกลับ ${returnIso} → เหลือ ~${res.approxMonthsRemaining} เดือน (${res.isValid ? 'ผ่าน' : 'ไม่ผ่าน'})`}
          >
            <div className="space-y-2">
              <div className={`text-2xl font-bold ${res.isValid ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {res.isValid ? 'ผ่านเกณฑ์เดินทาง' : 'เสี่ยงไม่ผ่านเกณฑ์ — ควรทำเล่มใหม่'}
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200">{res.message}</p>
              <p className="text-xs text-slate-500 font-mono">
                เหลือวันคงเหลือหลังวันกลับ: {res.daysRemainingAfterReturn} วัน (~{res.approxMonthsRemaining} เดือน)
              </p>
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
