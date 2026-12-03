import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { THAI_PROVINCES_77 } from '../../../utils/travelUtils';

const REGIONS = ['ทั้งหมด', 'กลาง', 'เหนือ', 'ตะวันออกเฉียงเหนือ', 'ตะวันออก', 'ตะวันตก', 'ใต้'] as const;

export default function ThaiProvinceLookupTool() {
  const tool = getToolBySlug('thai-province-lookup')!;
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState<(typeof REGIONS)[number]>('ทั้งหมด');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THAI_PROVINCES_77.filter((p) => {
      if (region !== 'ทั้งหมด' && p.region !== region) return false;
      if (!q) return true;
      return (
        p.nameTh.includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.postalPrefix.startsWith(q) ||
        p.plateCode.includes(q) ||
        (p.airportIata?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [query, region]);

  const copySummary = filtered
    .map((p) => `${p.nameTh} (${p.nameEn}) | ภาค${p.region} | ปณ. ${p.postalPrefix}xxx | ทะเบียน ${p.plateCode}${p.airportIata ? ` | สนามบิน ${p.airportIata}` : ''}`)
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor="province-search" className="block text-sm font-medium mb-1">
                ค้นหาจังหวัด / รหัสไปรษณีย์ 2 หลักแรก / ตัวย่อทะเบียน / รหัสสนามบิน
              </label>
              <input
                id="province-search"
                type="text"
                placeholder="เช่น เชียงใหม่, CNX, 50, ชม..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="province-region" className="block text-sm font-medium mb-1">กรองตามภูมิภาค</label>
              <select
                id="province-region"
                value={region}
                onChange={(e) => setRegion(e.target.value as (typeof REGIONS)[number])}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>
                    {r === 'ทั้งหมด' ? 'ทุกภาค (77 จังหวัด)' : `ภาค${r}`}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <ResultBox title={`พบ ${filtered.length} จังหวัด (จากทั้งหมด 77 จังหวัด)`} copyText={copySummary}>
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2 pr-3">จังหวัด</th>
                  <th className="py-2 pr-3">English</th>
                  <th className="py-2 pr-3">ภาค</th>
                  <th className="py-2 pr-3">รหัส ปณ.</th>
                  <th className="py-2 pr-3">ทะเบียนย่อ</th>
                  <th className="py-2">สนามบิน (IATA)</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.nameTh} className="border-b border-slate-100 dark:border-slate-800/70">
                    <td className="py-2 pr-3 font-medium text-slate-900 dark:text-slate-100">{p.nameTh}</td>
                    <td className="py-2 pr-3 text-slate-600 dark:text-slate-400">{p.nameEn}</td>
                    <td className="py-2 pr-3">{p.region}</td>
                    <td className="py-2 pr-3 font-mono-code">{p.postalPrefix}xxx</td>
                    <td className="py-2 pr-3">{p.plateCode}</td>
                    <td className="py-2 font-mono-code text-teal-700 dark:text-teal-400">{p.airportIata ?? '—'}</td>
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
