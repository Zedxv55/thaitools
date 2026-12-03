import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateThaiStampDuty, StampDutyTypeId } from '../../../utils/legalUtils';
import { RATES_METADATA, THAI_STAMP_DUTY_RATES } from '../../../utils/rates';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function ThaiStampDutyCalculatorTool() {
  const tool = getToolBySlug('thai-stamp-duty-calculator')!;
  const [typeId, setTypeId] = useState<StampDutyTypeId>('hire-of-work');
  const [amountBaht, setAmountBaht] = useState(50000);

  const selectedMeta = THAI_STAMP_DUTY_RATES.find((r) => r.id === typeId) ?? THAI_STAMP_DUTY_RATES[0];
  const isFlat = 'flatStamp' in selectedMeta;
  const res = useMemo(() => calculateThaiStampDuty(typeId, amountBaht), [typeId, amountBaht]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source={`บัญชีอัตราอากรแสตมป์ ท้ายหมวด 6 ประมวลรัษฎากร (${RATES_METADATA.sources.taxAndVat})`} />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="stamp-type" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ประเภทตราสาร / สัญญา
            </label>
            <select
              id="stamp-type"
              value={typeId}
              onChange={(e) => setTypeId(e.target.value as StampDutyTypeId)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {THAI_STAMP_DUTY_RATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          {!isFlat && (
            <div>
              <label htmlFor="stamp-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                มูลค่าในสัญญา / ยอดกู้ยืม / ค่าเช่าตลอดสัญญา (บาท)
              </label>
              <input
                id="stamp-amount"
                type="number"
                min="0"
                step="500"
                value={amountBaht}
                onChange={(e) => setAmountBaht(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
              />
            </div>
          )}
        </div>
        <ResultBox
          title={`ค่าอากรแสตมป์โดยประมาณ — ${res.label}`}
          copyText={`${res.label} (${isFlat ? 'อัตราคงที่' : `มูลค่า ${amountBaht.toLocaleString()} บาท`}) → อากรแสตมป์ ${res.stampDutyBaht.toLocaleString()} บาท`}
        >
          <div className="space-y-2">
            <div className="text-3xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {res.stampDutyBaht.toLocaleString()} บาท
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{res.ruleSummary}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
