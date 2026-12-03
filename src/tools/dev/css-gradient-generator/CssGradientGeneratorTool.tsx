import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

export default function CssGradientGeneratorTool() {
  const tool = getToolBySlug('css-gradient-generator')!;
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [angle, setAngle] = useState(135);
  const [color1, setColor1] = useState('#0D9488');
  const [stop1, setStop1] = useState(0);
  const [color2, setColor2] = useState('#2563EB');
  const [stop2, setStop2] = useState(100);
  const [useThird, setUseThird] = useState(false);
  const [color3, setColor3] = useState('#7C3AED');

  const cssValue = useMemo(() => {
    const stops = useThird
      ? `${color1} ${stop1}%, ${color3} 50%, ${color2} ${stop2}%`
      : `${color1} ${stop1}%, ${color2} ${stop2}%`;
    return type === 'linear' ? `linear-gradient(${angle}deg, ${stops})` : `radial-gradient(circle, ${stops})`;
  }, [type, angle, color1, stop1, color2, stop2, useThird, color3]);

  const fullCss = `background: ${color1};\nbackground: ${cssValue};`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div
          className="h-44 sm:h-52 w-full rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner"
          style={{ background: cssValue }}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          <div>
            <label htmlFor="grad-type" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              ชนิด Gradient
            </label>
            <select
              id="grad-type"
              value={type}
              onChange={(e) => setType(e.target.value as 'linear' | 'radial')}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm"
            >
              <option value="linear">Linear Gradient (เส้นตรง)</option>
              <option value="radial">Radial Gradient (วงกลม)</option>
            </select>
          </div>

          <div>
            <label htmlFor="grad-angle" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              องศา ({angle}°)
            </label>
            <input
              id="grad-angle"
              type="range"
              min={0}
              max={360}
              disabled={type === 'radial'}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label htmlFor="grad-c1" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                สีที่ 1 ({stop1}%)
              </label>
              <input id="grad-c1" type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="h-9 w-16 rounded cursor-pointer" />
            </div>
            <input type="range" min={0} max={100} value={stop1} onChange={(e) => setStop1(Number(e.target.value))} className="w-full accent-teal-600 mt-4" aria-label="จุดเริ่มสีที่ 1" />
          </div>

          <div className="flex items-center gap-3">
            <div>
              <label htmlFor="grad-c2" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                สีที่ 2 ({stop2}%)
              </label>
              <input id="grad-c2" type="color" value={color2} onChange={(e) => setColor2(e.target.value)} className="h-9 w-16 rounded cursor-pointer" />
            </div>
            <input type="range" min={0} max={100} value={stop2} onChange={(e) => setStop2(Number(e.target.value))} className="w-full accent-teal-600 mt-4" aria-label="จุดสิ้นสุดสีที่ 2" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input type="checkbox" checked={useThird} onChange={(e) => setUseThird(e.target.checked)} className="accent-teal-600" />
            <span>เพิ่มสีตรงกลาง (สีที่ 3)</span>
          </label>
          {useThird && (
            <input type="color" value={color3} onChange={(e) => setColor3(e.target.value)} className="h-8 w-14 rounded cursor-pointer" aria-label="สีที่ 3" />
          )}
        </div>

        <ResultBox title="โค้ด CSS Gradient" value={fullCss} mono />
      </div>
    </ToolLayout>
  );
}
