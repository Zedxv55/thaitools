import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { formatThaiOfficialDate } from '../../../utils/lifeUtils';

export default function BuddhistGregorianDateTool() {
  const tool = getToolBySlug('buddhist-gregorian-date')!;
  const todayIso = new Date().toISOString().slice(0, 10);
  const [isoDate, setIsoDate] = useState<string>(todayIso);
  const [quickYearInput, setQuickYearInput] = useState<string>(String(new Date().getFullYear() + 543));

  const formatted = useMemo(() => {
    try {
      return { res: formatThaiOfficialDate(isoDate), error: null as string | null };
    } catch (err) {
      return { res: null, error: err instanceof Error ? err.message : 'วันที่ไม่ถูกต้อง' };
    }
  }, [isoDate]);

  const quickYear = Number(quickYearInput) || 0;
  const convertedYear = quickYear >= 2400 ? `${quickYear} พ.ศ. = ค.ศ. ${quickYear - 543}` : quickYear > 0 ? `${quickYear} ค.ศ. = พ.ศ. ${quickYear + 543}` : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="bg-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เลือกวันที่ (ค.ศ.) เพื่อแปลงเป็นรูปแบบไทย/ราชการ
            </label>
            <input id="bg-date" type="date" value={isoDate} onChange={(e) => setIsoDate(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="bg-year" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              แปลงเลขปี พ.ศ. ↔ ค.ศ. ด่วน (±543)
            </label>
            <input
              id="bg-year"
              type="number"
              min={1}
              max={9999}
              value={quickYearInput}
              onChange={(e) => setQuickYearInput(e.target.value)}
              placeholder="กรอกปี ค.ศ. เช่น 2026 หรือ พ.ศ. เช่น 2569"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
            {convertedYear && <div className="mt-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300">{convertedYear}</div>}
          </div>
        </div>

        <ErrorBox message={formatted.error} />

        {formatted.res && (
          <ResultBox title="รูปแบบวันที่ พ.ศ. / ค.ศ. และหนังสือราชการไทย">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                ['วันที่ราชการแบบเต็ม', formatted.res.thaiFullDate],
                ['วันที่แบบย่อ (พ.ศ.)', formatted.res.thaiShortDate],
                ['ปีพุทธศักราช (พ.ศ.) / คริสต์ศักราช (ค.ศ.)', `พ.ศ. ${formatted.res.beYear} / ค.ศ. ${formatted.res.adYear}`],
                ['รูปแบบสากล ISO 8601', isoDate],
              ].map(([label, val]) => (
                <div key={label} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                  <div>
                    <div className="text-xs text-slate-500">{label}</div>
                    <div className="mt-0.5 text-sm font-bold text-slate-900 dark:text-slate-100">{val}</div>
                  </div>
                  <CopyButton text={val} label="คัดลอก" />
                </div>
              ))}
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
