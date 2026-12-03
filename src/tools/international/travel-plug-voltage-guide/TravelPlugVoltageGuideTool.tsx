import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { TRAVEL_PLUG_DATABASE } from '../../../utils/internationalUtils';

export default function TravelPlugVoltageGuideTool() {
  const tool = getToolBySlug('travel-plug-voltage-guide')!;
  const [query, setQuery] = useState('');
  const [selectedIso, setSelectedIso] = useState<string>('JP');

  const filtered = useMemo(
    () =>
      TRAVEL_PLUG_DATABASE.filter(
        (item) =>
          item.country.toLowerCase().includes(query.trim().toLowerCase()) ||
          item.plugs.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [query],
  );
  const active = TRAVEL_PLUG_DATABASE.find((p) => p.iso === selectedIso) ?? TRAVEL_PLUG_DATABASE[1];

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="plug-country" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เลือกประเทศปลายทาง</label>
            <select id="plug-country" value={selectedIso} onChange={(e) => setSelectedIso(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white">
              {TRAVEL_PLUG_DATABASE.map((p) => (
                <option key={p.iso} value={p.iso}>{p.country} — {p.plugs}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="plug-filter" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ค้นหาประเทศหรือชนิดหัวปลั๊ก (เช่น Type G)</label>
            <input id="plug-filter" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="พิมพ์ชื่อประเทศ หรือ Type..." className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
        </div>
        <ResultBox
          title={`ข้อมูลปลั๊กไฟและแรงดันไฟฟ้า — ${active.country}`}
          copyText={`${active.country}: หัวปลั๊ก ${active.plugs} | แรงดัน ${active.voltage} ${active.freq} | ${active.note}`}
        >
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 p-3">
                <div className="text-xs text-teal-800 dark:text-teal-300">รูปแบบหัวปลั๊ก</div>
                <div className="text-lg font-bold text-teal-700 dark:text-teal-400">{active.plugs}</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">แรงดันและความถี่</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">{active.voltage} / {active.freq}</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">ต้องพกหัวแปลงจากไทยไหม?</div>
                <div className="text-lg font-bold text-slate-900 dark:text-white">
                  {active.needAdapterFromTh ? 'ควรพกหัวแปลง (Adapter)' : 'เสียบ 2 ขาแบนบางรุ่นได้'}
                </div>
              </div>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200">{active.note}</p>
          </div>
        </ResultBox>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-2.5">ประเทศ</th>
                <th className="p-2.5">ชนิดปลั๊ก</th>
                <th className="p-2.5">แรงดัน / Hz</th>
                <th className="p-2.5">หมายเหตุ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {filtered.map((item) => (
                <tr key={item.iso} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer" onClick={() => setSelectedIso(item.iso)}>
                  <td className="p-2.5 font-medium text-slate-900 dark:text-white">{item.country}</td>
                  <td className="p-2.5 font-mono">{item.plugs}</td>
                  <td className="p-2.5 font-mono">{item.voltage} ({item.freq})</td>
                  <td className="p-2.5 text-slate-600 dark:text-slate-300">{item.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ToolLayout>
  );
}
