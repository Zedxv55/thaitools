import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';

const fmt = (n: number) => n.toLocaleString('th-TH', { maximumFractionDigits: 4 });

export default function PercentageCalculatorTool() {
  const tool = getToolBySlug('percentage-calculator')!;

  // Mode 1: X% of Y
  const [p1, setP1] = useState<string>('15');
  const [v1, setV1] = useState<string>('2500');

  // Mode 2: X is what % of Y
  const [x2, setX2] = useState<string>('350');
  const [y2, setY2] = useState<string>('1400');

  // Mode 3: % change from A to B
  const [from3, setFrom3] = useState<string>('800');
  const [to3, setTo3] = useState<string>('1000');

  const r1 = useMemo(() => ((Number(p1) || 0) / 100) * (Number(v1) || 0), [p1, v1]);
  const r2 = useMemo(() => {
    const denom = Number(y2) || 0;
    return denom !== 0 ? ((Number(x2) || 0) / denom) * 100 : 0;
  }, [x2, y2]);
  const r3 = useMemo(() => {
    const a = Number(from3) || 0;
    const b = Number(to3) || 0;
    return a !== 0 ? ((b - a) / Math.abs(a)) * 100 : 0;
  }, [from3, to3]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <ResultBox title="1. หาค่า X% ของจำนวน Y" actions={<CopyButton text={fmt(r1)} label="คัดลอกค่า" />}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <input type="number" aria-label="เปอร์เซ็นต์" value={p1} onChange={(e) => setP1(e.target.value)} className="w-28 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>% ของ</span>
            <input type="number" aria-label="จำนวนทั้งหมด" value={v1} onChange={(e) => setV1(e.target.value)} className="w-36 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>=</span>
            <span className="text-xl font-bold text-teal-700 dark:text-teal-300">{fmt(r1)}</span>
          </div>
        </ResultBox>

        <ResultBox title="2. ค่า X คิดเป็นกี่เปอร์เซ็นต์ (%) ของ Y" actions={<CopyButton text={`${fmt(r2)}%`} label="คัดลอก %" />}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <input type="number" aria-label="ค่าส่วนย่อย" value={x2} onChange={(e) => setX2(e.target.value)} className="w-32 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>เป็นกี่ % ของ</span>
            <input type="number" aria-label="ค่าฐาน" value={y2} onChange={(e) => setY2(e.target.value)} className="w-32 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>=</span>
            <span className="text-xl font-bold text-teal-700 dark:text-teal-300">{fmt(r2)}%</span>
          </div>
        </ResultBox>

        <ResultBox title="3. คำนวณเปอร์เซ็นต์เพิ่มขึ้น / ลดลง (% Change)" actions={<CopyButton text={`${r3 >= 0 ? '+' : ''}${fmt(r3)}%`} label="คัดลอก %" />}>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span>จากเดิม</span>
            <input type="number" aria-label="ค่าเดิม" value={from3} onChange={(e) => setFrom3(e.target.value)} className="w-32 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>เปลี่ยนเป็น</span>
            <input type="number" aria-label="ค่าใหม่" value={to3} onChange={(e) => setTo3(e.target.value)} className="w-32 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2" />
            <span>=</span>
            <span className={`text-xl font-bold ${r3 >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {r3 >= 0 ? 'เพิ่มขึ้น +' : 'ลดลง '}
              {fmt(r3)}%
            </span>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
