import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { calculateLoan } from '../../../utils/calculators';

function fmt(n: number): string {
  return n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function LoanCalculatorTool() {
  const tool = getToolBySlug('loan-calculator')!;
  const [principalStr, setPrincipalStr] = useState<string>('1000000');
  const [rateStr, setRateStr] = useState<string>('4.5');
  const [monthsStr, setMonthsStr] = useState<string>('60');
  const [interestType, setInterestType] = useState<'effective' | 'flat'>('effective');
  const [showAllRows, setShowAllRows] = useState<boolean>(false);

  const outcome = useMemo(() => {
    const principal = Number(principalStr);
    const annualInterestRate = Number(rateStr);
    const months = Number(monthsStr);
    if (!principalStr.trim() || Number.isNaN(principal) || Number.isNaN(annualInterestRate) || Number.isNaN(months)) {
      return { data: null, error: 'กรุณากรอกข้อมูลตัวเลขให้ครบถ้วน' };
    }
    try {
      return {
        data: calculateLoan({ principal, annualInterestRate, months, interestType }),
        error: null,
      };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง' };
    }
  }, [principalStr, rateStr, monthsStr, interestType]);

  const data = outcome.data;
  const principalPct = data && data.totalPayment > 0 ? (data.principal / data.totalPayment) * 100 : 100;
  const interestPct = 100 - principalPct;

  // SVG Donut math
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const principalDash = (principalPct / 100) * circumference;

  const visibleRows = data ? (showAllRows ? data.schedule : data.schedule.slice(0, 12)) : [];

  const summaryCopy = data
    ? `วงเงินกู้: ${fmt(data.principal)} บาท | ดอกเบี้ย ${rateStr}%/ปี (${
        interestType === 'effective' ? 'ลดต้นลดดอก' : 'คงที่'
      }) | ระยะเวลา ${monthsStr} เดือน | ผ่อนต่อเดือน: ${fmt(data.monthlyPayment)} บาท | ดอกเบี้ยรวม: ${fmt(
        data.totalInterest,
      )} บาท | ยอดจ่ายรวม: ${fmt(data.totalPayment)} บาท`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="inline-flex flex-wrap rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
          <button
            type="button"
            onClick={() => setInterestType('effective')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              interestType === 'effective'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            ลดต้นลดดอก (Effective Rate · บ้าน/ทั่วไป)
          </button>
          <button
            type="button"
            onClick={() => setInterestType('flat')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              interestType === 'flat'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            ดอกเบี้ยคงที่ (Flat Rate · รถยนต์/เช่าซื้อ)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="loan-principal" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              วงเงินกู้ (บาท)
            </label>
            <input
              id="loan-principal"
              type="number"
              min={1}
              step="1000"
              value={principalStr}
              onChange={(e) => setPrincipalStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="loan-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              อัตราดอกเบี้ยต่อปี (%)
            </label>
            <input
              id="loan-rate"
              type="number"
              min={0}
              max={100}
              step="0.1"
              value={rateStr}
              onChange={(e) => setRateStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="loan-months" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ระยะเวลาผ่อน (เดือน)
            </label>
            <input
              id="loan-months"
              type="number"
              min={1}
              max={600}
              step={1}
              value={monthsStr}
              onChange={(e) => setMonthsStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {[12, 36, 60, 120, 360].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthsStr(String(m))}
                  className="rounded border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] font-mono-code text-slate-600 dark:text-slate-300 hover:border-teal-500"
                >
                  {m}ด.
                </button>
              ))}
            </div>
          </div>
        </div>

        <ErrorBox message={outcome.error} />

        {data && (
          <div className="space-y-6">
            {/* Summary + SVG Chart */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_220px] gap-6 items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">ยอดผ่อนชำระต่อเดือนโดยประมาณ</p>
                    <p className="text-3xl font-bold tabular-nums text-teal-700 dark:text-teal-400 mt-1">
                      {fmt(data.monthlyPayment)} <span className="text-base font-normal">บาท/เดือน</span>
                    </p>
                  </div>
                  <CopyButton text={summaryCopy} label="คัดลอกสรุป" size="sm" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">เงินต้นทั้งหมด</p>
                    <p className="text-sm sm:text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                      {fmt(data.principal)} บาท
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">ดอกเบี้ยรวมตลอดสัญญา</p>
                    <p className="text-sm sm:text-base font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                      {fmt(data.totalInterest)} บาท
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">ยอดชำระรวมทั้งหมด</p>
                    <p className="text-sm sm:text-base font-semibold tabular-nums text-slate-900 dark:text-white">
                      {fmt(data.totalPayment)} บาท
                    </p>
                  </div>
                </div>
              </div>

              {/* SVG Ratio Donut Chart */}
              <div className="flex flex-col items-center">
                <svg viewBox="0 0 140 140" className="h-36 w-36" role="img" aria-label="กราฟสัดส่วนเงินต้นและดอกเบี้ย">
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="16"
                    className="text-amber-500/80 dark:text-amber-500/70"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="16"
                    strokeDasharray={`${principalDash} ${circumference}`}
                    transform="rotate(-90 70 70)"
                    className="text-teal-600 dark:text-teal-400"
                  />
                  <text
                    x="70"
                    y="67"
                    textAnchor="middle"
                    className="fill-slate-900 dark:fill-white text-xs font-bold tabular-nums"
                  >
                    {principalPct.toFixed(0)}%
                  </text>
                  <text
                    x="70"
                    y="82"
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                  >
                    เงินต้น
                  </text>
                </svg>
                <div className="mt-2 flex items-center gap-4 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 tabular-nums">
                    <span className="h-2.5 w-2.5 rounded-sm bg-teal-600" aria-hidden="true" />
                    เงินต้น {principalPct.toFixed(1)}%
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-300 tabular-nums">
                    <span className="h-2.5 w-2.5 rounded-sm bg-amber-500" aria-hidden="true" />
                    ดอกเบี้ย {interestPct.toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            {/* Amortization Table */}
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  ตารางผ่อนชำระรายงวด ({data.schedule.length} งวด)
                </h3>
                {data.schedule.length > 12 && (
                  <button
                    type="button"
                    onClick={() => setShowAllRows((v) => !v)}
                    className="text-xs font-medium text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    {showAllRows ? 'แสดงเฉพาะ 12 งวดแรก' : `ดูครบทั้ง ${data.schedule.length} งวด`}
                  </button>
                )}
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                    <tr>
                      <th className="px-3.5 py-2.5 font-medium">งวดที่</th>
                      <th className="px-3.5 py-2.5 font-medium text-right">ค่างวด</th>
                      <th className="px-3.5 py-2.5 font-medium text-right">ตัดเงินต้น</th>
                      <th className="px-3.5 py-2.5 font-medium text-right">ดอกเบี้ย</th>
                      <th className="px-3.5 py-2.5 font-medium text-right">เงินต้นคงเหลือ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 tabular-nums">
                    {visibleRows.map((row) => (
                      <tr key={row.month} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-3.5 py-2 font-medium text-slate-900 dark:text-slate-100">{row.month}</td>
                        <td className="px-3.5 py-2 text-right">{fmt(row.payment)}</td>
                        <td className="px-3.5 py-2 text-right text-teal-700 dark:text-teal-400">
                          {fmt(row.principalPaid)}
                        </td>
                        <td className="px-3.5 py-2 text-right text-amber-700 dark:text-amber-400">
                          {fmt(row.interestPaid)}
                        </td>
                        <td className="px-3.5 py-2 text-right font-medium text-slate-800 dark:text-slate-200">
                          {fmt(row.remainingBalance)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
