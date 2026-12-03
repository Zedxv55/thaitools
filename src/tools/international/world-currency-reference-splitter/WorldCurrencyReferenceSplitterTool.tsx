import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

const CURRENCY_DEFAULTS = [
  { code: 'JPY', name: 'เยนญี่ปุ่น', thbPerUnit: 0.23 },
  { code: 'USD', name: 'ดอลลาร์สหรัฐ', thbPerUnit: 34.5 },
  { code: 'EUR', name: 'ยูโร', thbPerUnit: 36.8 },
  { code: 'GBP', name: 'ปอนด์สเตอร์ลิง', thbPerUnit: 43.8 },
  { code: 'KRW', name: 'วอนเกาหลี', thbPerUnit: 0.025 },
  { code: 'SGD', name: 'ดอลลาร์สิงคโปร์', thbPerUnit: 25.7 },
  { code: 'CNY', name: 'หยวนจีน', thbPerUnit: 4.78 },
  { code: 'VND', name: 'ดองเวียดนาม', thbPerUnit: 0.00136 },
];

export default function WorldCurrencyReferenceSplitterTool() {
  const tool = getToolBySlug('world-currency-reference-splitter')!;
  const [selectedCode, setSelectedCode] = useState('JPY');
  const [rateThb, setRateThb] = useState(0.23);
  const [foreignAmount, setForeignAmount] = useState(12500);
  const [travelers, setTravelers] = useState(4);
  const [fxFeePct, setFxFeePct] = useState(2.5);

  const calc = useMemo(() => {
    const baseThb = Math.max(0, foreignAmount) * Math.max(0, rateThb);
    const withFeeThb = baseThb * (1 + Math.max(0, fxFeePct) / 100);
    const perPersonThb = withFeeThb / Math.max(1, travelers);
    const perPersonForeign = foreignAmount / Math.max(1, travelers);
    return {
      baseThb: Math.round(baseThb * 100) / 100,
      withFeeThb: Math.round(withFeeThb * 100) / 100,
      perPersonThb: Math.round(perPersonThb * 100) / 100,
      perPersonForeign: Math.round(perPersonForeign * 100) / 100,
    };
  }, [foreignAmount, rateThb, travelers, fxFeePct]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="rounded-xl border border-amber-300 dark:border-amber-800/80 bg-amber-50/80 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
          เรตเริ่มต้นเป็นค่าอ้างอิงเบื้องต้นเท่านั้น (ไม่มีการดึงข้อมูลจากภายนอก) คุณสามารถแก้เรตแลกเงินจริงตามบัตรหรือร้านแลกเงินได้ทันที
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="fx-curr" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">สกุลเงินต่างประเทศ</label>
            <select
              id="fx-curr"
              value={selectedCode}
              onChange={(e) => {
                const found = CURRENCY_DEFAULTS.find((c) => c.code === e.target.value);
                setSelectedCode(e.target.value);
                if (found) setRateThb(found.thbPerUnit);
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {CURRENCY_DEFAULTS.map((c) => (
                <option key={c.code} value={c.code}>{c.code} — {c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="fx-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เรตแลก (บาท ต่อ 1 {selectedCode})</label>
            <input id="fx-rate" type="number" min="0.0001" step="0.01" value={rateThb} onChange={(e) => setRateThb(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fx-amt" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ยอดบิล ({selectedCode})</label>
            <input id="fx-amt" type="number" min="0" step="10" value={foreignAmount} onChange={(e) => setForeignAmount(Number(e.target.value))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label htmlFor="fx-people" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">จำนวนคนหาร / ค่าธรรมเนียมรูดบัตร (%)</label>
            <div className="grid grid-cols-2 gap-2">
              <input id="fx-people" type="number" min="1" max="50" value={travelers} onChange={(e) => setTravelers(Number(e.target.value))} aria-label="จำนวนคนหาร" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-sm text-slate-900 dark:text-white" />
              <input type="number" min="0" max="10" step="0.5" value={fxFeePct} onChange={(e) => setFxFeePct(Number(e.target.value))} aria-label="ค่าธรรมเนียมแปลงสกุลเงิน %" className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 font-mono text-sm text-slate-900 dark:text-white" />
            </div>
          </div>
        </div>
        <ResultBox
          title="สรุปยอดเงินบาทและยอดหารต่อคน"
          copyText={`${foreignAmount.toLocaleString()} ${selectedCode} (เรต ${rateThb}, +ค่าธรรมเนียม ${fxFeePct}%) = ${calc.withFeeThb.toLocaleString()} บาท | หาร ${travelers} คน = คนละ ${calc.perPersonThb.toLocaleString()} บาท`}
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3.5">
              <div className="text-xs text-teal-800 dark:text-teal-300">ยอดต่อคน (บาท)</div>
              <div className="text-2xl font-bold text-teal-700 dark:text-teal-400 tabular-nums">{calc.perPersonThb.toLocaleString()} ฿</div>
              <div className="text-xs text-slate-500">({calc.perPersonForeign.toLocaleString()} {selectedCode}/คน)</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500">รวมเป็นเงินบาท (รวมค่าธรรมเนียม {fxFeePct}%)</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{calc.withFeeThb.toLocaleString()} ฿</div>
            </div>
            <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5">
              <div className="text-xs text-slate-500">ยอดเงินบาทก่อนค่าธรรมเนียม</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">{calc.baseThb.toLocaleString()} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
