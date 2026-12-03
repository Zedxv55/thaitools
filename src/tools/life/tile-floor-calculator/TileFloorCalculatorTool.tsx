import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';
import { calculateTileCount } from '../../../utils/lifeUtils';

export default function TileFloorCalculatorTool() {
  const tool = getToolBySlug('tile-floor-calculator')!;
  const [areaWidth, setAreaWidth] = useState<string>('4');
  const [areaLength, setAreaLength] = useState<string>('5');
  const [tileWidthCm, setTileWidthCm] = useState<string>('60');
  const [tileLengthCm, setTileLengthCm] = useState<string>('60');
  const [wastePercent, setWastePercent] = useState<string>('10');
  const [tilesPerBox, setTilesPerBox] = useState<string>('4');

  const res = useMemo(() => {
    return calculateTileCount({
      areaWidthM: Number(areaWidth) || 0,
      areaLengthM: Number(areaLength) || 0,
      tileWidthCm: Number(tileWidthCm) || 60,
      tileLengthCm: Number(tileLengthCm) || 60,
      wastePercent: Number(wastePercent) || 0,
      tilesPerBox: Number(tilesPerBox) || 4,
    });
  }, [areaWidth, areaLength, tileWidthCm, tileLengthCm, wastePercent, tilesPerBox]);

  const summary = `พื้นที่ ${res.areaSqm.toFixed(2)} ตร.ม. | กระเบื้อง ${tileWidthCm}×${tileLengthCm} ซม. (เผื่อตัดเศษ ${wastePercent}%) -> ต้องใช้ ${res.tilesWithWaste} แผ่น (${res.boxesNeeded} กล่อง)`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'แกรนิตโต้ 60×60 ซม. (4 แผ่น/กล่อง)', w: '60', l: '60', box: '4' },
            { label: 'กระเบื้อง 30×30 ซม. (11 แผ่น/กล่อง)', w: '30', l: '30', box: '11' },
            { label: 'ลายไม้ 15×60 ซม. (11 แผ่น/กล่อง)', w: '15', l: '60', box: '11' },
            { label: 'แผ่นใหญ่ 60×120 ซม. (2 แผ่น/กล่อง)', w: '60', l: '120', box: '2' },
          ].map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setTileWidthCm(p.w);
                setTileLengthCm(p.l);
                setTilesPerBox(p.box);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs hover:border-teal-500"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="tf-aw" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ความกว้างพื้นที่ (ม.)</label>
            <input id="tf-aw" type="number" min={0} step={0.1} value={areaWidth} onChange={(e) => setAreaWidth(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="tf-al" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ความยาวพื้นที่ (ม.)</label>
            <input id="tf-al" type="number" min={0} step={0.1} value={areaLength} onChange={(e) => setAreaLength(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="tf-tw" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">กว้างกระเบื้อง (ซม.)</label>
            <input id="tf-tw" type="number" min={1} value={tileWidthCm} onChange={(e) => setTileWidthCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="tf-tl" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ยาวกระเบื้อง (ซม.)</label>
            <input id="tf-tl" type="number" min={1} value={tileLengthCm} onChange={(e) => setTileLengthCm(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="tf-waste" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">เผื่อตัดเศษ (%)</label>
            <input id="tf-waste" type="number" min={0} max={30} value={wastePercent} onChange={(e) => setWastePercent(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
          <div>
            <label htmlFor="tf-box" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">จำนวนแผ่น/กล่อง</label>
            <input id="tf-box" type="number" min={1} value={tilesPerBox} onChange={(e) => setTilesPerBox(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm" />
          </div>
        </div>

        <ResultBox title="จำนวนกระเบื้องและกล่องที่ต้องสั่งซื้อ" actions={<CopyButton text={summary} label="คัดลอกสรุปสั่งของ" />}>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4">
              <div className="text-xs text-teal-700 dark:text-teal-300">จำนวนกล่องที่ต้องซื้อ</div>
              <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{res.boxesNeeded} กล่อง</div>
              <div className="text-[11px] text-teal-600 mt-0.5">({res.boxesNeeded * (Number(tilesPerBox) || 4)} แผ่น)</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">จำนวนแผ่น (รวมเผื่อ {wastePercent}%)</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.tilesWithWaste} แผ่น</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">จำนวนแผ่นพอดีพื้นที่</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.exactTiles.toFixed(1)} แผ่น</div>
            </div>
            <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4">
              <div className="text-xs text-slate-500">พื้นที่รวมทั้งหมด</div>
              <div className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">{res.areaSqm.toFixed(2)} ตร.ม.</div>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
