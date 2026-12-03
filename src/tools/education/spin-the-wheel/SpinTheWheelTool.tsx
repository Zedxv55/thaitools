import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ToolLayout } from '../../../components/shared';
import { cryptoRandomInt } from '../../../utils/educationUtils';

const SLICE_COLORS = [
  '#0d9488',
  '#0284c7',
  '#f59e0b',
  '#e11d48',
  '#7c3aed',
  '#16a34a',
  '#ea580c',
  '#4f46e5',
];

export default function SpinTheWheelTool() {
  const tool = getToolBySlug('spin-the-wheel')!;
  const [itemsText, setItemsText] = useState<string>(
    'กะเพราหมูสับ\nข้าวมันไก่\nส้มตำไก่ย่าง\nก๋วยเตี๋ยวต้มยำ\nข้าวผัดกุ้ง\nชาบูบุฟเฟต์',
  );
  const [rotation, setRotation] = useState<number>(0);
  const [spinning, setSpinning] = useState<boolean>(false);
  const [winner, setWinner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items = itemsText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const spinWheel = () => {
    setError(null);
    if (items.length < 2) {
      setError('กรุณาใส่ตัวเลือกอย่างน้อย 2 รายการเพื่อหมุนวงล้อ');
      return;
    }
    if (spinning) return;

    const chosenIndex = cryptoRandomInt(0, items.length - 1);
    const sliceDeg = 360 / items.length;
    // Pointer sits at top (0 deg / 12 o'clock). Slice i spans [i*sliceDeg, (i+1)*sliceDeg] clockwise from top.
    const centerOfSlice = chosenIndex * sliceDeg + sliceDeg / 2;
    // Rotating wheel clockwise by `targetAngle` puts `centerOfSlice` at top when `(centerOfSlice + targetAngle) % 360 === 0`
    const targetRemainder = (360 - (centerOfSlice % 360)) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const deltaMod = (targetRemainder - currentMod + 360) % 360;
    const extraSpins = 5 * 360;
    const nextRotation = rotation + extraSpins + deltaMod;

    setSpinning(true);
    setWinner(null);
    setRotation(nextRotation);

    window.setTimeout(() => {
      setSpinning(false);
      setWinner(items[chosenIndex]);
    }, 3600);
  };

  const count = Math.max(items.length, 2);
  const sliceDeg = 360 / count;
  const radius = 150;
  const cx = 160;
  const cy = 160;

  const describeArc = (startAngleDeg: number, endAngleDeg: number) => {
    const startRad = ((startAngleDeg - 90) * Math.PI) / 180;
    const endRad = ((endAngleDeg - 90) * Math.PI) / 180;
    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);
    const largeArc = endAngleDeg - startAngleDeg > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-8 items-start">
        <div className="flex flex-col items-center space-y-5">
          <div className="relative flex flex-col items-center">
            <div
              aria-hidden="true"
              className="z-10 -mb-3 h-0 w-0 border-x-[12px] border-t-[20px] border-x-transparent border-t-slate-900 dark:border-t-white drop-shadow"
            />
            <div
              className="transition-transform duration-[3600ms] ease-[cubic-bezier(0.15,0.85,0.2,1)]"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              <svg width="320" height="320" viewBox="0 0 320 320" className="drop-shadow-md">
                {items.length >= 2 ? (
                  items.map((label, idx) => {
                    const start = idx * sliceDeg;
                    const end = (idx + 1) * sliceDeg;
                    const midClock = start + sliceDeg / 2;
                    const midRad = ((midClock - 90) * Math.PI) / 180;
                    const tx = cx + radius * 0.6 * Math.cos(midRad);
                    const ty = cy + radius * 0.6 * Math.sin(midRad);
                    const radialAngle = midClock > 180 ? midClock + 90 : midClock - 90;
                    const shortLabel = label.length > 14 ? `${label.slice(0, 13)}…` : label;
                    return (
                      <g key={idx}>
                        <path
                          d={describeArc(start, end)}
                          fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                          stroke="#ffffff"
                          strokeWidth="2"
                        />
                        <text
                          x={tx}
                          y={ty}
                          fill="#ffffff"
                          fontSize={items.length > 10 ? '10' : '11.5'}
                          fontWeight="700"
                          textAnchor="middle"
                          dominantBaseline="middle"
                          transform={`rotate(${radialAngle}, ${tx}, ${ty})`}
                        >
                          {shortLabel}
                        </text>
                      </g>
                    );
                  })
                ) : (
                  <circle cx={cx} cy={cy} r={radius} fill="#94a3b8" />
                )}
                <circle cx={cx} cy={cy} r="20" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
              </svg>
            </div>
          </div>

          <button
            type="button"
            disabled={spinning || items.length < 2}
            onClick={spinWheel}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-45 text-white px-8 py-3 text-base font-bold shadow-sm transition-colors"
          >
            {spinning ? 'กำลังหมุนวงล้อ...' : 'หมุนวงล้อเสี่ยงทาย!'}
          </button>

          {winner && (
            <div className="w-full max-w-md rounded-xl border border-teal-300 dark:border-teal-700 bg-teal-50 dark:bg-teal-950/40 p-4 text-center">
              <div className="text-xs font-medium text-teal-700 dark:text-teal-400">ผลลัพธ์ที่ได้คือ</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{winner}</div>
            </div>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
          <label className="block text-sm font-semibold text-slate-900 dark:text-white">
            รายการตัวเลือกบนวงล้อ ({items.length} ช่อง)
          </label>
          <textarea
            rows={10}
            value={itemsText}
            onChange={(e) => setItemsText(e.target.value)}
            placeholder="พิมพ์ตัวเลือกบรรทัดละ 1 รายการ..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
          />
          <ErrorBox message={error} />
        </div>
      </div>
    </ToolLayout>
  );
}
