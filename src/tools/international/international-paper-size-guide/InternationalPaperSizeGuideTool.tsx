import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { PAPER_SIZES_LIST } from '../../../utils/internationalUtils';

export default function InternationalPaperSizeGuideTool() {
  const tool = getToolBySlug('international-paper-size-guide')!;
  const [query, setQuery] = useState('');

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PAPER_SIZES_LIST;
    return PAPER_SIZES_LIST.filter(
      (p) => p.name.toLowerCase().includes(q) || p.use.toLowerCase().includes(q),
    );
  }, [query]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="paper-q" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ค้นหาขนาดกระดาษ (เช่น A4, F4, Letter, โปสเตอร์)</label>
          <input id="paper-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="พิมพ์ชื่อขนาดหรือการใช้งาน..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
        </div>
        <ResultBox
          title={`ตารางขนาดกระดาษสากล ISO, US และ F4 ราชการไทย (${rows.length} รายการ)`}
          copyText={rows.map((r) => `${r.name}: ${r.mm} mm (${r.px300} px @300DPI)`).join('\n')}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="p-2.5">ชื่อขนาด</th>
                  <th className="p-2.5">มิลลิเมตร (mm)</th>
                  <th className="p-2.5">นิ้ว (inch)</th>
                  <th className="p-2.5">พิกเซล @300 DPI</th>
                  <th className="p-2.5">การใช้งานที่พบบ่อย</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {rows.map((r) => (
                  <tr key={r.name}>
                    <td className="p-2.5 font-bold text-teal-700 dark:text-teal-400">{r.name}</td>
                    <td className="p-2.5 font-mono">{r.mm}</td>
                    <td className="p-2.5 font-mono">{r.inch}</td>
                    <td className="p-2.5 font-mono">{r.px300}</td>
                    <td className="p-2.5 text-slate-600 dark:text-slate-300">{r.use}</td>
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
