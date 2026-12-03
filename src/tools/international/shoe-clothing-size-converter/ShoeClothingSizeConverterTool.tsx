import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { convertShoeSizesFromCm, SHIRT_SIZE_CHART } from '../../../utils/internationalUtils';

export default function ShoeClothingSizeConverterTool() {
  const tool = getToolBySlug('shoe-clothing-size-converter')!;
  const [footCm, setFootCm] = useState(26);
  const shoe = useMemo(() => convertShoeSizesFromCm(footCm), [footCm]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="max-w-sm">
          <label htmlFor="shoe-cm" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            ความยาวเท้า (เซนติเมตร / Mondo CM): <span className="font-mono font-bold text-teal-700 dark:text-teal-400">{footCm} cm</span>
          </label>
          <input id="shoe-cm" type="range" min="19" max="32" step="0.5" value={footCm} onChange={(e) => setFootCm(Number(e.target.value))} className="w-full accent-teal-600" />
        </div>
        <ResultBox
          title="ตารางเทียบไซซ์รองเท้าสากล (อิงความยาวเท้าจริง CM)"
          copyText={`ความยาวเท้า ${shoe.cm} cm ≈ EU ${shoe.eu} | US Men ${shoe.usMen} | US Women ${shoe.usWomen} | UK ${shoe.uk}`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
            {[
              { k: 'CM / JP', v: `${shoe.cm}` },
              { k: 'EU', v: `${shoe.eu}` },
              { k: 'US Men', v: `${shoe.usMen}` },
              { k: 'US Women', v: `${shoe.usWomen}` },
              { k: 'UK', v: `${shoe.uk}` },
            ].map((cell) => (
              <div key={cell.k} className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">{cell.k}</div>
                <div className="text-xl font-bold text-slate-900 dark:text-white font-mono tabular-nums">{cell.v}</div>
              </div>
            ))}
          </div>
        </ResultBox>
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300">
              <tr>
                <th className="p-2.5">ไซซ์ US/สากล</th>
                <th className="p-2.5">รอบอก (นิ้ว)</th>
                <th className="p-2.5">รอบอก (ซม.)</th>
                <th className="p-2.5">EU</th>
                <th className="p-2.5">ญี่ปุ่น (JP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {SHIRT_SIZE_CHART.map((row) => (
                <tr key={row.size}>
                  <td className="p-2.5 font-bold text-teal-700 dark:text-teal-400">{row.size}</td>
                  <td className="p-2.5 font-mono">{row.chestIn}</td>
                  <td className="p-2.5 font-mono">{row.chestCm}</td>
                  <td className="p-2.5 font-mono">{row.eu}</td>
                  <td className="p-2.5 font-mono">{row.jp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ToolLayout>
  );
}
