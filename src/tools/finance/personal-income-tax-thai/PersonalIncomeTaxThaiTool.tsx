import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateThaiPersonalTax } from '../../../utils/financeUtils';
import { THAI_STATUTORY_YEAR_BE } from '../../../utils/rates';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function PersonalIncomeTaxThaiTool() {
  const tool = getToolBySlug('personal-income-tax-thai')!;
  const [monthlySalary, setMonthlySalary] = useState<string>('45000');
  const [annualBonus, setAnnualBonus] = useState<string>('45000');
  const [otherIncome, setOtherIncome] = useState<string>('0');
  const [hasSpouse, setHasSpouse] = useState<boolean>(false);
  const [childrenCount, setChildrenCount] = useState<string>('0');
  const [parentsCount, setParentsCount] = useState<string>('0');
  const [annualSso, setAnnualSso] = useState<string>('9000');
  const [pvdOrRmf, setPvdOrRmf] = useState<string>('0');
  const [lifeInsurance, setLifeInsurance] = useState<string>('0');
  const [thaiEsg, setThaiEsg] = useState<string>('0');
  const [homeInterest, setHomeInterest] = useState<string>('0');
  const [otherDeductions, setOtherDeductions] = useState<string>('0');

  const res = useMemo(() => {
    return calculateThaiPersonalTax({
      monthlySalary: Number(monthlySalary) || 0,
      annualBonus: Number(annualBonus) || 0,
      otherAnnualIncome: Number(otherIncome) || 0,
      hasSpouseNoIncome: hasSpouse,
      childrenCount: Number(childrenCount) || 0,
      parentsCount: Number(parentsCount) || 0,
      annualSso: Number(annualSso) || 0,
      pvdOrRmf: Number(pvdOrRmf) || 0,
      lifeInsurance: Number(lifeInsurance) || 0,
      thaiEsg: Number(thaiEsg) || 0,
      homeInterest: Number(homeInterest) || 0,
      otherDeductions: Number(otherDeductions) || 0,
    });
  }, [
    monthlySalary,
    annualBonus,
    otherIncome,
    hasSpouse,
    childrenCount,
    parentsCount,
    annualSso,
    pvdOrRmf,
    lifeInsurance,
    thaiEsg,
    homeInterest,
    otherDeductions,
  ]);

  const copySummary = `เงินได้ทั้งปี ${fmt(res.annualIncome)} บาท | หักค่าใช้จ่าย ${fmt(res.expenseDeduction)} บาท | ค่าลดหย่อนรวม ${fmt(res.totalAllowances)} บาท | เงินได้สุทธิ ${fmt(res.netTaxableIncome)} บาท | ภาษีที่ต้องจ่าย ${fmt(res.totalTax)} บาท (เฉลี่ย ${fmt(res.monthlyTaxEstimate)} บาท/เดือน)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางภาษี/กฎหมาย (อ้างอิงโครงสร้างอัตราภาษี ภ.ง.ด.90/91 ปี พ.ศ. {THAI_STATUTORY_YEAR_BE})
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pit-salary" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              เงินเดือน (บาท/เดือน)
            </label>
            <input id="pit-salary" type="number" min={0} value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="pit-bonus" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              โบนัสทั้งปี (บาท)
            </label>
            <input id="pit-bonus" type="number" min={0} value={annualBonus} onChange={(e) => setAnnualBonus(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="pit-other" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
              รายได้อื่น ๆ ทั้งปี (บาท)
            </label>
            <input id="pit-other" type="number" min={0} value={otherIncome} onChange={(e) => setOtherIncome(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 p-4 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">ค่าลดหย่อนภาษี (ส่วนตัวพื้นฐาน 60,000 บาท รวมให้อัตโนมัติ)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="pit-sso" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">ประกันสังคมทั้งปี (บาท)</label>
              <input id="pit-sso" type="number" min={0} value={annualSso} onChange={(e) => setAnnualSso(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="pit-children" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">จำนวนบุตร (คนละ 30,000 บ.)</label>
              <input id="pit-children" type="number" min={0} max={20} value={childrenCount} onChange={(e) => setChildrenCount(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="pit-parents" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">ลดหย่อนบิดามารดา (0–4 คน)</label>
              <input id="pit-parents" type="number" min={0} max={4} value={parentsCount} onChange={(e) => setParentsCount(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div className="flex items-end pb-1.5">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                <input type="checkbox" checked={hasSpouse} onChange={(e) => setHasSpouse(e.target.checked)} className="accent-teal-600 rounded" />
                คู่สมรสไม่มีเงินได้ (+60,000 บ.)
              </label>
            </div>
            <div>
              <label htmlFor="pit-pvd" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">PVD / RMF / บำนาญ (สูงสุด 500,000)</label>
              <input id="pit-pvd" type="number" min={0} value={pvdOrRmf} onChange={(e) => setPvdOrRmf(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="pit-ins" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">ประกันชีวิต/สุขภาพ (สูงสุด 100,000)</label>
              <input id="pit-ins" type="number" min={0} value={lifeInsurance} onChange={(e) => setLifeInsurance(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="pit-esg" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">กองทุน ThaiESG (สูงสุด 300,000)</label>
              <input id="pit-esg" type="number" min={0} value={thaiEsg} onChange={(e) => setThaiEsg(e.target.value)} className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm" />
            </div>
            <div>
              <label htmlFor="pit-home" className="block text-xs text-slate-600 dark:text-slate-400 mb-1">ดอกเบี้ยบ้าน / ลดหย่อนอื่น (บาท)</label>
              <input
                id="pit-home"
                type="number"
                min={0}
                value={Number(homeInterest) + Number(otherDeductions)}
                onChange={(e) => {
                  setHomeInterest(String(Math.min(100_000, Number(e.target.value) || 0)));
                  setOtherDeductions(String(Math.max(0, (Number(e.target.value) || 0) - 100_000)));
                }}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox title="ผลคำนวณภาษีเงินได้บุคคลธรรมดาทั้งปี" actions={<CopyButton text={copySummary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ภาษีที่ต้องชำระทั้งปี</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.totalTax)} ฿</div>
              <div className="text-[11px] text-teal-600 dark:text-teal-400 mt-0.5">
                เฉลี่ย {fmt(res.monthlyTaxEstimate)} บ./เดือน (Effective {res.effectiveTaxRate.toFixed(2)}%)
              </div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เงินได้พึงประเมินรวม</div>
              <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{fmt(res.annualIncome)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">หักค่าใช้จ่าย + ลดหย่อนรวม</div>
              <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{fmt(res.expenseDeduction + res.totalAllowances)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เงินได้สุทธิที่นำไปคิดภาษี</div>
              <div className="mt-1 text-lg font-bold text-slate-900 dark:text-slate-100">{fmt(res.netTaxableIncome)} ฿</div>
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2">ขั้นเงินได้สุทธิ</th>
                  <th className="px-3 py-2 text-right">อัตราภาษี</th>
                  <th className="px-3 py-2 text-right">เงินได้ในขั้นนี้</th>
                  <th className="px-3 py-2 text-right">ภาษีในขั้นนี้</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {res.brackets.map((b) => (
                  <tr key={b.label} className={b.taxableInBracket > 0 ? 'bg-teal-50/30 dark:bg-teal-950/10 font-medium' : 'text-slate-400'}>
                    <td className="px-3 py-2">{b.label}</td>
                    <td className="px-3 py-2 text-right">{b.ratePercent}%</td>
                    <td className="px-3 py-2 text-right">{fmt(b.taxableInBracket)}</td>
                    <td className="px-3 py-2 text-right">{fmt(b.taxAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
