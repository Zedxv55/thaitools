import { useMemo, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { computePieAngles, parseChartSeriesCsv } from '../../../utils/editorStudioUtils';

type ChartType = 'bar' | 'line' | 'pie';

export default function ChartGraphMakerTool() {
  const tool = getToolBySlug('chart-graph-maker')!;
  const [title, setTitle] = useState('ยอดขายรายไตรมาส (ล้านบาท)');
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [rawData, setRawData] = useState('Q1 ม.ค.-มี.ค., 120\nQ2 เม.ย.-มิ.ย., 165\nQ3 ก.ค.-ก.ย., 148\nQ4 ต.ค.-ธ.ค., 210');
  const svgRef = useRef<SVGSVGElement | null>(null);

  const points = useMemo(() => parseChartSeriesCsv(rawData), [rawData]);
  const pieSlices = useMemo(() => computePieAngles(points), [points]);
  const maxVal = useMemo(() => Math.max(1, ...points.map((p) => p.value)), [points]);

  const svgBlob = useMemo(() => {
    const W = 720;
    const H = 440;
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let body = '';

    if (chartType === 'bar' && points.length > 0) {
      const padL = 70;
      const padR = 30;
      const padT = 64;
      const padB = 64;
      const chartW = W - padL - padR;
      const chartH = H - padT - padB;
      const step = chartW / points.length;
      const barW = Math.min(68, step * 0.58);
      body += `<line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>`;
      points.forEach((p, idx) => {
        const bh = Math.max(0, (p.value / maxVal) * chartH);
        const x = padL + idx * step + (step - barW) / 2;
        const y = padT + chartH - bh;
        body += `<rect x="${x}" y="${y}" width="${barW}" height="${bh}" rx="6" fill="${p.color}"/>`;
        body += `<text x="${x + barW / 2}" y="${y - 8}" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${p.value.toLocaleString()}</text>`;
        body += `<text x="${x + barW / 2}" y="${padT + chartH + 22}" text-anchor="middle" font-size="12" fill="#334155">${esc(p.label)}</text>`;
      });
    } else if (chartType === 'line' && points.length > 0) {
      const padL = 70;
      const padR = 40;
      const padT = 64;
      const padB = 64;
      const chartW = W - padL - padR;
      const chartH = H - padT - padB;
      const coords = points.map((p, idx) => {
        const x = points.length === 1 ? padL + chartW / 2 : padL + (idx / (points.length - 1)) * chartW;
        const y = padT + chartH - (p.value / maxVal) * chartH;
        return { x, y, p };
      });
      body += `<line x1="${padL}" y1="${padT + chartH}" x2="${W - padR}" y2="${padT + chartH}" stroke="#94a3b8" stroke-width="1.5"/>`;
      if (coords.length > 1) {
        const d = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
        body += `<path d="${d}" fill="none" stroke="#0d9488" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
      coords.forEach(({ x, y, p }) => {
        body += `<circle cx="${x}" cy="${y}" r="6" fill="#0d9488" stroke="#ffffff" stroke-width="2"/>`;
        body += `<text x="${x}" y="${y - 12}" text-anchor="middle" font-size="13" font-weight="700" fill="#0f172a">${p.value.toLocaleString()}</text>`;
        body += `<text x="${x}" y="${padT + chartH + 22}" text-anchor="middle" font-size="12" fill="#334155">${esc(p.label)}</text>`;
      });
    } else if (chartType === 'pie' && pieSlices.length > 0) {
      const cx = 240;
      const cy = 236;
      const r = 135;
      pieSlices.forEach((s, idx) => {
        const x1 = cx + r * Math.cos(s.startAngle);
        const y1 = cy + r * Math.sin(s.startAngle);
        const x2 = cx + r * Math.cos(s.endAngle);
        const y2 = cy + r * Math.sin(s.endAngle);
        const largeArc = s.endAngle - s.startAngle > Math.PI ? 1 : 0;
        const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
        body += `<path d="${d}" fill="${s.color}" stroke="#ffffff" stroke-width="2"/>`;
        const ly = 110 + idx * 28;
        body += `<rect x="430" y="${ly - 12}" width="14" height="14" rx="3" fill="${s.color}"/>`;
        body += `<text x="452" y="${ly}" font-size="13" fill="#0f172a">${esc(s.label)} (${s.percent}%)</text>`;
      });
    }

    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <rect width="${W}" height="${H}" rx="12" fill="#ffffff"/>
  <text x="${W / 2}" y="34" text-anchor="middle" font-size="19" font-weight="700" font-family="sans-serif" fill="#0f172a">${esc(title)}</text>
  ${body}
</svg>`;
    return { svgStr, blob: new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' }) };
  }, [title, chartType, points, pieSlices, maxVal]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="chart-title" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              หัวข้อกราฟ
            </label>
            <input
              id="chart-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">ชนิดกราฟ</span>
            <div className="grid grid-cols-3 gap-2">
              {([
                ['bar', 'กราฟแท่ง'],
                ['line', 'กราฟเส้น'],
                ['pie', 'แผนภูมิวงกลม'],
              ] as const).map(([val, lbl]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setChartType(val)}
                  className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                    chartType === val
                      ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                      : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="chart-csv" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ข้อมูล (รูปแบบ: ชื่อรายการ, ตัวเลข แยกทีละบรรทัด)
            </label>
            <textarea
              id="chart-csv"
              rows={6}
              value={rawData}
              onChange={(e) => setRawData(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>

          <DownloadButton
            blob={svgBlob.blob}
            filename="thaitools-chart.svg"
            label="ดาวน์โหลดกราฟเวกเตอร์ (.SVG)"
            className="w-full justify-center"
          />
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-center">
          <div
            ref={(el) => {
              if (el) svgRef.current = el.querySelector('svg');
            }}
            className="w-full max-w-[720px] overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800 bg-white"
            // SVG constructed exclusively from escaped numeric values & sanitized strings
            dangerouslySetInnerHTML={{ __html: svgBlob.svgStr }}
          />
        </div>
      </div>
    </ToolLayout>
  );
}
