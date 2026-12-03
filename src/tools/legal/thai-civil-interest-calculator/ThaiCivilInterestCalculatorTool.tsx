import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateThaiCivilInterest } from '../../../utils/legalUtils';
import { RATES_METADATA, THAI_CIVIL_INTEREST_RATES } from '../../../utils/rates';
import { LegalDisclaimer } from '../LegalDisclaimer';

export default function ThaiCivilInterestCalculatorTool() {
  const tool = getToolBySlug('thai-civil-interest-calculator')!;
  const [principal, setPrincipal] = useState(100000);
  const [rate, setRate] = useState<number>(THAI_CIVIL_INTEREST_RATES.defaultInterestRatePercent);
  const [days, setDays] = useState(90);

  const res = useMemo(
    () => calculateThaiCivilInterest({ principalBaht: principal, annualRatePercent: rate, days }),
    [principal, rate, days],
  );

  const copyText = `เงินต้น ${res.principalBaht.toLocaleString()} บาท | ดอกเบี้ย ${rate}% (${days} วัน) = ${res.interestBaht.toLocaleString()} บาท | รวม ${res.totalPayableBaht.toLocaleString()} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <LegalDisclaimer source={RATES_METADATA.sources.civilInterest} />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="civil-principal" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เงินต้นค้างชำระ (บาท)
            </label>
            <input
              id="civil-principal"
              type="number"
              min="0"
              step="100"
              value={principal}
              onChange={(e) => setPrincipal(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="civil-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              อัตราดอกเบี้ยต่อปี (%)
            </label>
            <input
              id="civil-rate"
              type="number"
              min="0"
              max="50"
              step="0.25"
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="civil-days" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนวันคิดดอกเบี้ย (วัน)
            </label>
            <input
              id="civil-days"
              type="number"
              min="1"
              max="3650"
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setRate(THAI_CIVIL_INTEREST_RATES.statutoryDefaultRatePercent)}
            className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            3% ตาม ป.พ.พ. ม.7 (ไม่ได้ตกลงอัตรา)
          </button>
          <button
            type="button"
            onClick={() => setRate(THAI_CIVIL_INTEREST_RATES.defaultInterestRatePercent)}
            className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            5% ดอกเบี้ยผิดนัด ป.พ.พ. ม.224
          </button>
          <button
            type="button"
            onClick={() => setRate(THAI_CIVIL_INTEREST_RATES.maxContractLoanRatePercent)}
            className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
          >
            15% เพดานสูงสุดสัญญากู้ ป.พ.พ. ม.654
          </button>
        </div>
        <ResultBox title="ผลคำนวณดอกเบี้ยแพ่งและพาณิชย์" copyText={copyText}>
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
                <div className="text-xs text-teal-800 dark:text-teal-300">ดอกเบี้ยรวม ({days} วัน)</div>
                <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                  {res.interestBaht.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">ยอดรวมเงินต้น + ดอกเบี้ย</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {res.totalPayableBaht.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿
                </div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
                <div className="text-xs text-slate-500 dark:text-slate-400">ดอกเบี้ยเฉลี่ยต่อวัน</div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {res.dailyInterestBaht.toLocaleString('th-TH', { minimumFractionDigits: 2 })} ฿/วัน
                </div>
              </div>
            </div>
            <p className={`text-xs font-medium ${res.exceedsLegalCap15Pct ? 'text-rose-600 dark:text-rose-400' : 'text-slate-600 dark:text-slate-300'}`}>
              {res.rateNote}
            </p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
