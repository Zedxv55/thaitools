import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import {
  convertUnit,
  sqmToThaiAreaBreakdown,
  thaiAreaToSqm,
  UNIT_DEFINITIONS,
  type UnitCategory,
} from '../../../utils/calculators';

function formatNumberSmart(n: number): string {
  if (!Number.isFinite(n)) return '0';
  if (Math.abs(n) > 0 && Math.abs(n) < 0.0001) return n.toExponential(4);
  return Number(n.toFixed(6)).toLocaleString('th-TH', { maximumFractionDigits: 6 });
}

export default function UnitConverterTool() {
  const tool = getToolBySlug('unit-converter')!;
  const [category, setCategory] = useState<UnitCategory>('area');
  const [valueStr, setValueStr] = useState<string>('1');
  const [fromUnit, setFromUnit] = useState<string>('rai');
  const [toUnit, setToUnit] = useState<string>('sqm');

  // Thai combined land calculator (Rai-Ngan-Sqwah)
  const [raiStr, setRaiStr] = useState<string>('1');
  const [nganStr, setNganStr] = useState<string>('2');
  const [sqwahStr, setSqwahStr] = useState<string>('50');

  const currentUnits = UNIT_DEFINITIONS[category].units;

  const handleCategoryChange = (nextCat: UnitCategory) => {
    setCategory(nextCat);
    const units = UNIT_DEFINITIONS[nextCat].units;
    setFromUnit(units[0].id);
    setToUnit(units[Math.min(1, units.length - 1)].id);
  };

  const outcome = useMemo(() => {
    const val = Number(valueStr);
    if (!valueStr.trim() || Number.isNaN(val)) {
      return { converted: null, allRows: [], error: 'กรุณากรอกตัวเลขที่ต้องการแปลง' };
    }
    try {
      const converted = convertUnit(category, val, fromUnit, toUnit);
      const allRows = currentUnits.map((u) => ({
        id: u.id,
        label: u.label,
        value: convertUnit(category, val, fromUnit, u.id),
      }));
      return { converted, allRows, error: null };
    } catch (err) {
      return {
        converted: null,
        allRows: [],
        error: err instanceof Error ? err.message : 'ไม่สามารถแปลงหน่วยได้',
      };
    }
  }, [category, valueStr, fromUnit, toUnit, currentUnits]);

  const combinedSqm = useMemo(() => {
    const r = Math.max(0, Number(raiStr || 0));
    const n = Math.max(0, Number(nganStr || 0));
    const w = Math.max(0, Number(sqwahStr || 0));
    return thaiAreaToSqm(r, n, w);
  }, [raiStr, nganStr, sqwahStr]);

  const thaiBreakdown = useMemo(() => {
    if (category !== 'area' || outcome.converted === null) return null;
    const sqm = convertUnit('area', Number(valueStr), fromUnit, 'sqm');
    return sqmToThaiAreaBreakdown(sqm);
  }, [category, valueStr, fromUnit, outcome.converted]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        {/* Category Tabs */}
        <div className="flex flex-wrap gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          {(Object.keys(UNIT_DEFINITIONS) as UnitCategory[]).map((catKey) => (
            <button
              key={catKey}
              type="button"
              onClick={() => handleCategoryChange(catKey)}
              className={`rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                category === catKey
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {UNIT_DEFINITIONS[catKey].title}
            </button>
          ))}
        </div>

        {/* Main Converter Box */}
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
          <div className="space-y-2">
            <label htmlFor="unit-input" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              ค่าต้นทาง
            </label>
            <input
              id="unit-input"
              type="number"
              step="any"
              value={valueStr}
              onChange={(e) => setValueStr(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-lg font-mono-code tabular-nums text-slate-900 dark:text-white"
            />
            <select
              aria-label="หน่วยต้นทาง"
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              const prevFrom = fromUnit;
              setFromUnit(toUnit);
              setToUnit(prevFrom);
            }}
            aria-label="สลับหน่วยต้นทางและปลายทาง"
            className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 text-slate-700 dark:text-slate-200 hover:border-teal-500"
          >
            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
          </button>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">ผลลัพธ์</span>
              {outcome.converted !== null && (
                <CopyButton text={String(Number(outcome.converted.toFixed(6)))} size="sm" />
              )}
            </div>
            <div className="w-full rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50/60 dark:bg-teal-950/30 px-3.5 py-2.5 text-lg font-bold font-mono-code tabular-nums text-teal-800 dark:text-teal-300 min-h-[46px] flex items-center">
              {outcome.converted !== null ? formatNumberSmart(outcome.converted) : '—'}
            </div>
            <select
              aria-label="หน่วยปลายทาง"
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              {currentUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ErrorBox message={outcome.error} />

        {/* Thai Land Breakdown if in area tab */}
        {category === 'area' && thaiBreakdown && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                เทียบเป็นมาตราวัดที่ดินไทย:{' '}
                <strong className="text-teal-700 dark:text-teal-400 tabular-nums">
                  {thaiBreakdown.rai} ไร่ {thaiBreakdown.ngan} งาน {thaiBreakdown.sqwah} ตารางวา
                </strong>
              </p>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                1 ไร่ = 4 งาน = 400 ตร.ว. = 1,600 ตร.ม.
              </span>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                คำนวณพื้นที่จากโฉนด (ไร่ - งาน - ตารางวา → ตารางเมตร)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
                <div>
                  <label htmlFor="thai-rai" className="block text-xs text-slate-500 mb-1">
                    ไร่
                  </label>
                  <input
                    id="thai-rai"
                    type="number"
                    min={0}
                    value={raiStr}
                    onChange={(e) => setRaiStr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-mono-code tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="thai-ngan" className="block text-xs text-slate-500 mb-1">
                    งาน
                  </label>
                  <input
                    id="thai-ngan"
                    type="number"
                    min={0}
                    value={nganStr}
                    onChange={(e) => setNganStr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-mono-code tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="thai-sqwah" className="block text-xs text-slate-500 mb-1">
                    ตารางวา
                  </label>
                  <input
                    id="thai-sqwah"
                    type="number"
                    min={0}
                    step="any"
                    value={sqwahStr}
                    onChange={(e) => setSqwahStr(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm font-mono-code tabular-nums"
                  />
                </div>
                <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5">
                  <span className="block text-[11px] text-slate-500">รวมเป็นตารางเมตร</span>
                  <span className="text-sm font-bold text-teal-700 dark:text-teal-400 tabular-nums">
                    {formatNumberSmart(combinedSqm)} ตร.ม.
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All Units Comparison Grid */}
        {outcome.allRows.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-2.5">
              ตารางเทียบทุกหน่วยในหมวด{UNIT_DEFINITIONS[category].title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {outcome.allRows.map((row) => (
                <div
                  key={row.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-sm"
                >
                  <span className="text-slate-600 dark:text-slate-400 text-xs">{row.label}</span>
                  <span className="font-mono-code font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                    {formatNumberSmart(row.value)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
