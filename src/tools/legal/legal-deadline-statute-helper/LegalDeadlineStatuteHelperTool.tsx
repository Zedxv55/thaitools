import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateLegalDeadline, safeThaiDateLabel } from '../../../utils/legalUtils';
import { RATES_METADATA } from '../../../utils/rates';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function LegalDeadlineStatuteHelperTool() {
  const tool = getToolBySlug('legal-deadline-statute-helper')!;
  const [startIso, setStartIso] = useState('2026-04-01');
  const [amount, setAmount] = useState(12);
  const [unit, setUnit] = useState<'days' | 'months' | 'years'>('days');

  const res = useMemo(() => {
    try {
      return calculateLegalDeadline(startIso, amount, unit);
    } catch {
      return null;
    }
  }, [startIso, amount, unit]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source={`ป.พ.พ. ม.193/3–193/8 (หากวันสุดท้ายตรงวันหยุดให้นับวันเปิดทำการถัดไป) และ ${RATES_METADATA.sources.holidays2026}`} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="dl-start" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              วันเริ่มต้นนับระยะเวลา
            </label>
            <input
              id="dl-start"
              type="date"
              value={startIso}
              onChange={(e) => setStartIso(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="dl-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนระยะเวลาที่กำหนด
            </label>
            <input
              id="dl-amt"
              type="number"
              min="0"
              max="3650"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="dl-unit" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              หน่วยเวลา
            </label>
            <select
              id="dl-unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as 'days' | 'months' | 'years')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="days">วัน (Days)</option>
              <option value="months">เดือน (Months)</option>
              <option value="years">ปี (Years)</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'แจ้งล่วงหน้า 30 วัน', a: 30, u: 'days' as const },
            { label: 'ทวงถาม 15 วัน', a: 15, u: 'days' as const },
            { label: 'สัญญา 1 ปี', a: 1, u: 'years' as const },
            { label: 'อายุความเช็ค/ตั๋วเงิน 1 ปี', a: 1, u: 'years' as const },
            { label: 'อายุความกู้ยืม 10 ปี', a: 10, u: 'years' as const },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setAmount(preset.a);
                setUnit(preset.u);
              }}
              className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {preset.label}
            </button>
          ))}
        </div>
        {res && (
          <ResultBox
            title="วันครบกำหนดสัญญา / วันสิ้นสุดระยะเวลาตามหลัก ป.พ.พ. ม.193/8"
            copyText={`เริ่ม ${startIso} + ${amount} ${unit} → วันตรงกำหนด ${res.rawDateIso} | วันทำการครบกำหนดจริง ${res.adjustedDateThai} (${res.adjustedDateIso})`}
          >
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
                  <div className="text-xs text-teal-800 dark:text-teal-300">วันทำการครบกำหนดจริง (ป.พ.พ. ม.193/8)</div>
                  <div className="text-xl font-bold text-teal-700 dark:text-teal-400 mt-0.5">{res.adjustedDateThai}</div>
                  <div className="text-xs font-mono text-slate-500">{res.adjustedDateIso}</div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                  <div className="text-xs text-slate-500 dark:text-slate-400">วันตรงตามปฏิทินก่อนเลื่อน</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">{safeThaiDateLabel(res.rawDateIso)}</div>
                  <div className="text-xs font-mono text-slate-500">{res.rawDateIso}</div>
                </div>
              </div>
              {res.shiftedDays > 0 ? (
                <p className="text-xs text-amber-700 dark:text-amber-300 font-medium">
                  เลื่อนไปข้างหน้า +{res.shiftedDays} วัน เนื่องจากวันครบกำหนดตรงกับวันหยุด: {res.shiftReasons.join(', ')}
                </p>
              ) : (
                <p className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                  วันครบกำหนดตรงกับวันทำการปกติ ไม่ต้องเลื่อนวัน
                </p>
              )}
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
