import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateRetirementPlan } from '../../../utils/financeUtils';

const fmt = (n: number) => n.toLocaleString('th-TH', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

export default function RetirementPlannerTool() {
  const tool = getToolBySlug('retirement-planner')!;
  const [currentAge, setCurrentAge] = useState<string>('30');
  const [retireAge, setRetireAge] = useState<string>('60');
  const [lifeExpectancy, setLifeExpectancy] = useState<string>('85');
  const [monthlyExpense, setMonthlyExpense] = useState<string>('25000');
  const [inflation, setInflation] = useState<string>('3');
  const [expectedReturn, setExpectedReturn] = useState<string>('6');
  const [currentSavings, setCurrentSavings] = useState<string>('200000');

  const res = useMemo(() => {
    const cAge = Math.max(15, Math.min(80, Number(currentAge) || 30));
    const rAge = Math.max(cAge + 1, Math.min(90, Number(retireAge) || 60));
    const lAge = Math.max(rAge + 1, Math.min(110, Number(lifeExpectancy) || 85));
    return calculateRetirementPlan({
      currentAge: cAge,
      retireAge: rAge,
      lifeExpectancy: lAge,
      monthlyExpenseToday: Number(monthlyExpense) || 0,
      inflationPercent: Number(inflation) || 0,
      expectedReturnPercent: Number(expectedReturn) || 0,
      currentSavings: Number(currentSavings) || 0,
    });
  }, [currentAge, retireAge, lifeExpectancy, monthlyExpense, inflation, expectedReturn, currentSavings]);

  const summary = `เตรียมเกษียณอีก ${res.yearsToRetire} ปี (ใช้ชีวิตหลังเกษียณ ${res.yearsInRetirement} ปี) | เป้าหมายเงินก้อน ณ วันเกษียณ ${fmt(res.targetRetirementCorpus)} บาท | ควรออมเพิ่มเดือนละ ${fmt(res.requiredMonthlySaving)} บาท`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-4 py-2.5 text-xs text-amber-800 dark:text-amber-200">
          ใช้ประมาณการเบื้องต้น ไม่ใช่คำปรึกษาทางการเงินส่วนบุคคล
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ret-cur" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อายุปัจจุบัน (ปี)</label>
            <input id="ret-cur" type="number" min={15} max={80} value={currentAge} onChange={(e) => setCurrentAge(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-age" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">อายุที่อยากเกษียณ (ปี)</label>
            <input id="ret-age" type="number" min={20} max={90} value={retireAge} onChange={(e) => setRetireAge(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-life" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">คาดว่าจะมีอายุถึง (ปี)</label>
            <input id="ret-life" type="number" min={40} max={110} value={lifeExpectancy} onChange={(e) => setLifeExpectancy(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-exp" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ค่าใช้จ่ายต่อเดือนวันนี้ (บาท)</label>
            <input id="ret-exp" type="number" min={0} value={monthlyExpense} onChange={(e) => setMonthlyExpense(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-sav" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เงินออมเกษียณที่มีอยู่แล้ว (บาท)</label>
            <input id="ret-sav" type="number" min={0} value={currentSavings} onChange={(e) => setCurrentSavings(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-inf" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เงินเฟ้อเฉลี่ย (%/ปี)</label>
            <input id="ret-inf" type="number" min={0} max={15} step={0.5} value={inflation} onChange={(e) => setInflation(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="ret-ret" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ผลตอบแทนลงทุนก่อนเกษียณ (%/ปี)</label>
            <input id="ret-ret" type="number" min={0} max={30} step={0.5} value={expectedReturn} onChange={(e) => setExpectedReturn(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
        </div>

        <ResultBox title="แผนเงินออมเพื่อการเกษียณ" actions={<CopyButton text={summary} label="คัดลอกสรุป" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">ทุนเกษียณที่ต้องมี (รวมเงินเฟ้อ)</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{fmt(res.targetRetirementCorpus)} ฿</div>
              <div className="text-[11px] text-teal-600 mt-0.5">ใช้ชีวิตอีก {res.yearsInRetirement} ปี</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ควรออมเพิ่มเดือนละ</div>
              <div className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">{fmt(res.requiredMonthlySaving)} ฿</div>
              <div className="text-[11px] text-slate-400">เป็นเวลา {res.yearsToRetire} ปี</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">ค่าใช้จ่าย/เดือน ณ วันเกษียณ</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.monthlyExpenseAtRetirement)} ฿</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">เงินออมเดิมที่จะโตในวันเกษียณ</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{fmt(res.projectedCurrentSavings)} ฿</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
