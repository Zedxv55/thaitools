import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { GroupExpenseMember, settleGroupExpenses } from '../../../utils/travelUtils';

const formatBaht = (n: number) =>
  n.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TravelBudgetGroupSplitterTool() {
  const tool = getToolBySlug('travel-budget-group-splitter')!;
  const [members, setMembers] = useState<GroupExpenseMember[]>([
    { name: 'เอ (จองที่พัก)', paid: 4800 },
    { name: 'บี (ค่าน้ำมัน)', paid: 1500 },
    { name: 'ซี (ค่าอาหาร)', paid: 900 },
    { name: 'ดี (ยังไม่สำรองจ่าย)', paid: 0 },
  ]);

  const result = useMemo(() => settleGroupExpenses(members), [members]);

  const updateMember = (idx: number, field: keyof GroupExpenseMember, value: string) => {
    setMembers((prev) =>
      prev.map((m, i) =>
        i === idx
          ? {
              ...m,
              [field]: field === 'paid' ? Math.max(0, Number(value) || 0) : value,
            }
          : m,
      ),
    );
  };

  const addMember = () => {
    setMembers((prev) => [...prev, { name: `เพื่อนคนที่ ${prev.length + 1}`, paid: 0 }]);
  };

  const removeMember = (idx: number) => {
    if (members.length <= 2) return;
    setMembers((prev) => prev.filter((_, i) => i !== idx));
  };

  const summaryText = [
    `ยอดรวมทั้งทริป: ${formatBaht(result.total)} บาท (เฉลี่ยคนละ ${formatBaht(result.perPerson)} บาท)`,
    ...result.transfers.map((t) => `${t.from} → โอนให้ ${t.to} จำนวน ${formatBaht(t.amount)} บาท`),
  ].join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              รายชื่อผู้ร่วมทริปและยอดที่สำรองจ่ายไปก่อน (บาท)
            </h2>
            <button
              type="button"
              onClick={addMember}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              เพิ่มสมาชิก
            </button>
          </div>

          <div className="space-y-2.5">
            {members.map((m, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  aria-label={`ชื่อสมาชิกคนที่ ${idx + 1}`}
                  value={m.name}
                  onChange={(e) => updateMember(idx, 'name', e.target.value)}
                  className="col-span-6 sm:col-span-7 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  min={0}
                  step="any"
                  aria-label={`ยอดจ่ายของ ${m.name}`}
                  value={m.paid}
                  onChange={(e) => updateMember(idx, 'paid', e.target.value)}
                  className="col-span-4 sm:col-span-4 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-right text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  aria-label={`ลบ ${m.name}`}
                  disabled={members.length <= 2}
                  onClick={() => removeMember(idx)}
                  className="col-span-2 sm:col-span-1 flex justify-center rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <ResultBox title="สรุปยอดโอนเคลียร์บิล (น้อยครั้งที่สุด)" copyText={summaryText}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-100 dark:bg-slate-950 p-3">
                <p className="text-xs text-slate-500">ยอดรวมทั้งทริป</p>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100">{formatBaht(result.total)} ฿</p>
              </div>
              <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3">
                <p className="text-xs text-teal-700 dark:text-teal-300">เฉลี่ยต่อคน</p>
                <p className="text-lg font-bold text-teal-800 dark:text-teal-200">{formatBaht(result.perPerson)} ฿</p>
              </div>
            </div>

            {result.transfers.length === 0 ? (
              <p className="text-sm text-emerald-700 dark:text-emerald-300 font-medium">ทุกคนจ่ายเท่ากันแล้ว ไม่มียอดต้องโอนเพิ่ม</p>
            ) : (
              <ul className="space-y-2">
                {result.transfers.map((t, i) => (
                  <li
                    key={i}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 px-3.5 py-2.5 text-sm"
                  >
                    <span className="text-slate-800 dark:text-slate-200">
                      <strong>{t.from}</strong> → โอนให้ <strong>{t.to}</strong>
                    </span>
                    <span className="font-bold text-teal-700 dark:text-teal-400">{formatBaht(t.amount)} บาท</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
