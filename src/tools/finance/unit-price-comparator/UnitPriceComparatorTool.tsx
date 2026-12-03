import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';

interface CompareItem {
  id: string;
  name: string;
  price: string;
  quantity: string;
  packCount: string;
}

export default function UnitPriceComparatorTool() {
  const tool = getToolBySlug('unit-price-comparator')!;
  const [unitLabel, setUnitLabel] = useState<string>('กรัม / มล.');
  const [items, setItems] = useState<CompareItem[]>([
    { id: '1', name: 'สินค้า A (แพ็กเล็ก)', price: '49', quantity: '200', packCount: '1' },
    { id: '2', name: 'สินค้า B (แพ็กใหญ่)', price: '119', quantity: '550', packCount: '1' },
    { id: '3', name: 'สินค้า C (แพ็กคู่)', price: '89', quantity: '200', packCount: '2' },
  ]);

  const evaluated = useMemo(() => {
    const rows = items.map((item) => {
      const price = Math.max(0, Number(item.price) || 0);
      const qty = Math.max(0, Number(item.quantity) || 0);
      const packs = Math.max(1, Number(item.packCount) || 1);
      const totalQty = qty * packs;
      const unitPrice = totalQty > 0 && price > 0 ? price / totalQty : Infinity;
      return { ...item, price, totalQty, unitPrice };
    });
    const validPrices = rows.map((r) => r.unitPrice).filter((p) => Number.isFinite(p) && p > 0);
    const minUnitPrice = validPrices.length > 0 ? Math.min(...validPrices) : Infinity;
    return { rows, minUnitPrice };
  }, [items]);

  const updateItem = (id: string, patch: Partial<CompareItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    if (items.length >= 6) return;
    setItems((prev) => [
      ...prev,
      { id: String(Date.now()), name: `สินค้า ${String.fromCharCode(65 + prev.length)}`, price: '', quantity: '', packCount: '1' },
    ]);
  };

  const bestRow = evaluated.rows.find((r) => r.unitPrice === evaluated.minUnitPrice);
  const summaryText = bestRow && Number.isFinite(bestRow.unitPrice)
    ? `คุ้มที่สุด: ${bestRow.name} (${bestRow.unitPrice.toFixed(4)} บาท/${unitLabel})`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label htmlFor="upc-unit" className="text-sm font-medium text-slate-700 dark:text-slate-300">
              หน่วยวัด:
            </label>
            <input
              id="upc-unit"
              type="text"
              value={unitLabel}
              onChange={(e) => setUnitLabel(e.target.value)}
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm w-40"
            />
          </div>
          <button
            type="button"
            onClick={addItem}
            disabled={items.length >= 6}
            className="rounded-lg border border-teal-600 text-teal-700 dark:text-teal-300 px-3 py-1.5 text-xs font-medium hover:bg-teal-50 dark:hover:bg-teal-950/30 disabled:opacity-40"
          >
            + เพิ่มรายการเปรียบเทียบ ({items.length}/6)
          </button>
        </div>

        <div className="space-y-3">
          {evaluated.rows.map((item) => {
            const isBest = Number.isFinite(evaluated.minUnitPrice) && item.unitPrice === evaluated.minUnitPrice;
            const diffPercent =
              Number.isFinite(evaluated.minUnitPrice) && Number.isFinite(item.unitPrice) && evaluated.minUnitPrice > 0
                ? ((item.unitPrice - evaluated.minUnitPrice) / evaluated.minUnitPrice) * 100
                : 0;

            return (
              <div
                key={item.id}
                className={`rounded-xl border p-4 transition-colors ${
                  isBest
                    ? 'border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
                  <div className="col-span-2">
                    <label className="block text-xs text-slate-500 mb-1">ชื่อสินค้า / ขนาด</label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">ราคา (บาท)</label>
                    <input
                      type="number"
                      min={0}
                      value={item.price}
                      onChange={(e) => updateItem(item.id, { price: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">ปริมาณ/ชิ้น ({unitLabel})</label>
                    <input
                      type="number"
                      min={0}
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, { quantity: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">จำนวนชิ้น/แพ็ก</label>
                    <input
                      type="number"
                      min={1}
                      value={item.packCount}
                      onChange={(e) => updateItem(item.id, { packCount: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm"
                    />
                  </div>
                  <div className="flex flex-col items-end justify-center">
                    <div className="text-xs text-slate-500">ราคาต่อหน่วย</div>
                    <div className="text-sm font-bold text-slate-900 dark:text-slate-100">
                      {Number.isFinite(item.unitPrice) ? `${item.unitPrice.toFixed(4)} ฿` : '-'}
                    </div>
                    {isBest ? (
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">คุ้มที่สุด!</span>
                    ) : (
                      Number.isFinite(item.unitPrice) && (
                        <span className="text-[11px] text-rose-600">แพงกว่า {diffPercent.toFixed(1)}%</span>
                      )
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {bestRow && Number.isFinite(bestRow.unitPrice) && (
          <ResultBox title="สรุปตัวเลือกที่คุ้มค่าที่สุด" actions={<CopyButton text={summaryText} label="คัดลอกผล" />}>
            <p className="text-base font-semibold text-emerald-700 dark:text-emerald-300">
              {bestRow.name} คุ้มค่าที่สุด เฉลี่ย {bestRow.unitPrice.toFixed(4)} บาท ต่อ {unitLabel} (รวม {bestRow.totalQty.toLocaleString('th-TH')} {unitLabel})
            </p>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
