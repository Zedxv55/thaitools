import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateNetSalarySso } from '../../../utils/financeUtils';
import { SSO_RATES, THAI_STATUTORY_YEAR_BE } from '../../../utils/rates';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function NetSalarySsoCalculatorTool() {
  const tool = getToolBySlug('net-salary-sso-calculator')!;
  const [salary, setSalary] = useState<string>('35000');
  const [allowance, setAllowance] = useState<string>('0');
  const [pvdPercent, setPvdPercent] = useState<string>('3');
  const [ssoCap, setSsoCap] = useState<number>(SSO_RATES.defaultWageCap);
  const [includeSso, setIncludeSso] = useState<boolean>(true);

  const result = useMemo(() => {
    const s = Math.max(0, Number(salary) || 0);
    const a = Math.max(0, Number(allowance) || 0);
    const pvd = Math.max(0, Math.min(15, Number(pvdPercent) || 0));
    return calculateNetSalarySso({
      monthlySalary: s,
      monthlyAllowance: a,
      pvdPercent: pvd,
      ssoWageCap: ssoCap,
      includeSso,
    });
  }, [salary, allowance, pvdPercent, ssoCap, includeSso]);

  const summaryText = `รายได้รวม ${fmt(result.grossMonthly)} บาท | ประกันสังคม ${fmt(result.ssoMonthly)} บาท | กองทุนสำรองเลี้ยงชีพ ${fmt(result.pvdMonthly)} บาท | ภาษีประมาณการ/เดือน ${fmt(result.taxMonthly)} บาท | เงินเดือนสุทธิรับจริง ${fmt(result.netMonthly)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมาย (อ้างอิงเกณฑ์ปี พ.ศ. {THAI_STATUTORY_YEAR_BE})
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ns-salary" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เงินเดือนประจำ (บาท/เดือน)
            </label>
            <input
              id="ns-salary"
              type="number"
              min={0}
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ns-allow" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เบี้ยเลี้ยง / ค่าตำแหน่ง (บาท/เดือน)
            </label>
            <input
              id="ns-allow"
              type="number"
              min={0}
              value={allowance}
              onChange={(e) => setAllowance(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ns-pvd" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              หักกองทุนสำรองฯ PVD (%)
            </label>
            <input
              id="ns-pvd"
              type="number"
              min={0}
              max={15}
              step={0.5}
              value={pvdPercent}
              onChange={(e) => setPvdPercent(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ns-cap" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เพดานค่าจ้างประกันสังคม (5%)
            </label>
            <select
              id="ns-cap"
              value={includeSso ? String(ssoCap) : '0'}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (v === 0) {
                  setIncludeSso(false);
                } else {
                  setIncludeSso(true);
                  setSsoCap(v);
                }
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            >
              <option value={SSO_RATES.defaultWageCap}>เพดาน 15,000 บาท (สูงสุด 750 บ.)</option>
              <option value={SSO_RATES.updatedWageCap2569}>เพดานใหม่ 17,500 บาท (สูงสุด 875 บ.)</option>
              <option value="0">ไม่หักประกันสังคม</option>
            </select>
          </div>
        </div>

        <ResultBox
          title="สรุปเงินเดือนสุทธิรับจริงต่อเดือน"
          actions={<CopyButton text={summaryText} label="คัดลอกสรุป" />}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">เงินเดือนสุทธิ (รับจริง)</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(result.netMonthly)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ประกันสังคม (ม.33)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">-{fmt(result.ssoMonthly)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">PVD ({pvdPercent || 0}%)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">-{fmt(result.pvdMonthly)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ภาษีหัก ณ ที่จ่าย (เฉลี่ย/เดือน)</div>
              <div className="mt-1 text-xl font-bold text-rose-600 dark:text-rose-400">-{fmt(result.taxMonthly)} ฿</div>
              <div className="text-[11px] text-slate-400 mt-0.5">ทั้งปีประมาณ {fmt(result.annualTax)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
