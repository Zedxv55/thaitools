import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { CampingGearItem, summarizeCampingGear } from '../../../utils/travelUtils';

const INITIAL_GEAR: CampingGearItem[] = [
  { name: 'เต็นท์โดม 2 คน + ฟลายชีต', category: 'ที่พัก', weightGrams: 2200, qty: 1 },
  { name: 'ถุงนอนขนเป็ด', category: 'เครื่องนอน', weightGrams: 850, qty: 1 },
  { name: 'แผ่นรองนอนพองลม', category: 'เครื่องนอน', weightGrams: 480, qty: 1 },
  { name: 'เตาแก๊สสนาม + หม้อต้มไทเทเนียม', category: 'ทำอาหาร', weightGrams: 340, qty: 1 },
  { name: 'ไฟฉายคาดหัว + Power Bank', category: 'ไฟฟ้าและส่องสว่าง', weightGrams: 290, qty: 1 },
];

export default function CampingGearWeightPlannerTool() {
  const tool = getToolBySlug('camping-gear-weight-planner')!;
  const [items, setItems] = useState<CampingGearItem[]>(INITIAL_GEAR);
  const [newName, setNewName] = useState('');
  const [newCat, setNewCat] = useState('ทั่วไป');
  const [newGrams, setNewGrams] = useState(250);

  const summary = useMemo(() => summarizeCampingGear(items), [items]);

  const addItem = () => {
    const clean = newName.trim();
    if (!clean) return;
    setItems((prev) => [...prev, { name: clean, category: newCat, weightGrams: Math.max(1, newGrams), qty: 1 }]);
    setNewName('');
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input
              type="text"
              aria-label="ชื่ออุปกรณ์เดินป่า"
              placeholder="ชื่ออุปกรณ์ เช่น เสื้อกันฝน, ขวดน้ำ..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="sm:col-span-5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <select
              aria-label="หมวดหมู่อุปกรณ์"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              className="sm:col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="ที่พัก">ที่พัก</option>
              <option value="เครื่องนอน">เครื่องนอน</option>
              <option value="ทำอาหาร">ทำอาหาร</option>
              <option value="ไฟฟ้าและส่องสว่าง">ไฟฟ้าและส่องสว่าง</option>
              <option value="ทั่วไป">ทั่วไป</option>
            </select>
            <input
              type="number"
              aria-label="น้ำหนัก (กรัม)"
              min={1}
              value={newGrams}
              onChange={(e) => setNewGrams(Math.max(1, Number(e.target.value) || 1))}
              className="sm:col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={addItem}
              className="sm:col-span-2 inline-flex items-center justify-center gap-1 rounded-lg bg-teal-600 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              เพิ่ม
            </button>
          </div>

          <div className="space-y-2">
            {items.map((it, idx) => (
              <div
                key={`${it.name}-${idx}`}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 px-3 py-2 text-sm"
              >
                <div>
                  <span className="font-medium">{it.name}</span>
                  <span className="ml-2 text-xs text-slate-500">({it.category})</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono-code font-semibold">{(it.weightGrams * it.qty).toLocaleString('th-TH')} g</span>
                  <button
                    type="button"
                    aria-label={`ลบ ${it.name}`}
                    onClick={() => removeItem(idx)}
                    className="rounded p-1 text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <ResultBox
          title={`น้ำหนักเป้รวม (Base Weight): ${summary.totalKg} กก. (${summary.totalGrams.toLocaleString('th-TH')} กรัม)`}
          copyText={`น้ำหนักสัมภาระรวม ${summary.totalKg} กก.\n` + summary.byCategory.map((c) => `${c.category}: ${c.grams}g (${c.percent}%)`).join('\n')}
        >
          <div className="space-y-2.5 text-sm">
            {summary.byCategory.map((c) => (
              <div key={c.category} className="space-y-1">
                <div className="flex justify-between text-xs font-medium">
                  <span>{c.category}</span>
                  <span>{(c.grams / 1000).toFixed(2)} กก. ({c.percent}%)</span>
                </div>
                <progress
                  value={Math.min(100, c.percent)}
                  max={100}
                  aria-label={`สัดส่วนน้ำหนักหมวด ${c.category}`}
                  className="h-2 w-full accent-teal-600 rounded-full overflow-hidden"
                />
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
