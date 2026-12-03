import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { getPackingChecklistPreset, PackingItem, PackingTripType } from '../../../utils/travelUtils';

const TRIP_TYPES: { id: PackingTripType; label: string }[] = [
  { id: 'beach', label: 'เที่ยวทะเล / เกาะ' },
  { id: 'mountain', label: 'เดินป่า / ภูเขา / กางเต็นท์' },
  { id: 'winter-abroad', label: 'ต่างประเทศ (อากาศหนาว)' },
  { id: 'business', label: 'ทริปทำงาน / ประชุม' },
];

export default function TripPackingChecklistTool() {
  const tool = getToolBySlug('trip-packing-checklist')!;
  const [tripType, setTripType] = useState<PackingTripType>('beach');
  const [nights, setNights] = useState(3);
  const [travelers, setTravelers] = useState(2);
  const [items, setItems] = useState<PackingItem[]>(() => getPackingChecklistPreset('beach', 3, 2));
  const [customItem, setCustomItem] = useState('');

  useEffect(() => {
    setItems(getPackingChecklistPreset(tripType, nights, travelers));
  }, [tripType, nights, travelers]);

  const toggleItem = (id: string) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, checked: !it.checked } : it)));
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const addCustom = () => {
    const clean = customItem.trim();
    if (!clean) return;
    setItems((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, category: 'รายการเพิ่มเติม', name: clean, qty: 1, checked: false },
    ]);
    setCustomItem('');
  };

  const checkedCount = items.filter((i) => i.checked).length;
  const exportText = items
    .map((i) => `[${i.checked ? 'x' : ' '}] ${i.name} (x${i.qty}) — ${i.category}`)
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="pack-trip-type" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                สไตล์ทริป
              </label>
              <select
                id="pack-trip-type"
                value={tripType}
                onChange={(e) => setTripType(e.target.value as PackingTripType)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {TRIP_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pack-nights" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                จำนวนคืน
              </label>
              <input
                id="pack-nights"
                type="number"
                min={1}
                max={60}
                value={nights}
                onChange={(e) => setNights(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <label htmlFor="pack-people" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                จำนวนผู้เดินทาง (คน)
              </label>
              <input
                id="pack-people"
                type="number"
                min={1}
                max={20}
                value={travelers}
                onChange={(e) => setTravelers(Math.max(1, Number(e.target.value) || 1))}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              aria-label="เพิ่มรายการสัมภาระใหม่"
              placeholder="เพิ่มของใช้ส่วนตัวที่ต้องการ เช่น กล้องถ่ายรูป, ขาตั้ง..."
              value={customItem}
              onChange={(e) => setCustomItem(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustom()}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
            <button
              type="button"
              onClick={addCustom}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              เพิ่มรายการ
            </button>
          </div>
        </div>

        <ResultBox
          title={`รายการจัดกระเป๋า (จัดแล้ว ${checkedCount}/${items.length} รายการ)`}
          copyText={exportText}
        >
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-3 py-2.5"
              >
                <label className="flex items-center gap-3 cursor-pointer flex-1">
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => toggleItem(item.id)}
                    className="h-4 w-4 rounded accent-teal-600"
                  />
                  <div>
                    <p
                      className={`text-sm font-medium ${
                        item.checked
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.category} · แนะนำ {item.qty} ชิ้น
                    </p>
                  </div>
                </label>
                <button
                  type="button"
                  aria-label={`ลบ ${item.name}`}
                  onClick={() => removeItem(item.id)}
                  className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
