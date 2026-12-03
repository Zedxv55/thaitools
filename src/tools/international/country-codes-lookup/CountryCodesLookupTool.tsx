import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { COUNTRY_CODES_LIST } from '../../../utils/internationalUtils';

export default function CountryCodesLookupTool() {
  const tool = getToolBySlug('country-codes-lookup')!;
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_CODES_LIST;
    return COUNTRY_CODES_LIST.filter(
      (c) =>
        c.nameTh.toLowerCase().includes(q) ||
        c.nameEn.toLowerCase().includes(q) ||
        c.iso2.toLowerCase().includes(q) ||
        c.iso3.toLowerCase().includes(q) ||
        c.dial.includes(q) ||
        c.currency.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="cc-search" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            ค้นหารหัสประเทศ ISO, รหัสโทรศัพท์ (+66, +81) หรือสกุลเงิน
          </label>
          <input
            id="cc-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="พิมพ์เช่น ญี่ปุ่น, JPN, +81, JPY..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <ResultBox
          title={`รายการรหัสประเทศมาตรฐานสากล (${rows.length} ประเทศ)`}
          copyText={rows.map((r) => `${r.nameTh} (${r.nameEn}): ${r.iso2}/${r.iso3} | ${r.dial} | ${r.currency}`).join('\n')}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2.5">ประเทศ</th>
                  <th className="p-2.5">ISO-2</th>
                  <th className="p-2.5">ISO-3</th>
                  <th className="p-2.5">รหัสโทร</th>
                  <th className="p-2.5">สกุลเงินหลัก</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.iso2}>
                    <td className="p-2.5 font-medium text-slate-900 dark:text-white">{r.nameTh} <span className="text-slate-400">({r.nameEn})</span></td>
                    <td className="p-2.5 font-mono font-bold text-teal-700 dark:text-teal-400">{r.iso2}</td>
                    <td className="p-2.5 font-mono">{r.iso3}</td>
                    <td className="p-2.5 font-mono">{r.dial}</td>
                    <td className="p-2.5">{r.currency}</td>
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
