import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

export default function CssBoxShadowGeneratorTool() {
  const tool = getToolBySlug('css-box-shadow-generator')!;
  const [x, setX] = useState(0);
  const [y, setY] = useState(12);
  const [blur, setBlur] = useState(28);
  const [spread, setSpread] = useState(-4);
  const [opacity, setOpacity] = useState(0.2);
  const [shadowColor, setShadowColor] = useState('#0F172A');
  const [inset, setInset] = useState(false);

  const rgbaColor = useMemo(() => {
    const clean = shadowColor.replace('#', '');
    const r = parseInt(clean.slice(0, 2), 16) || 0;
    const g = parseInt(clean.slice(2, 4), 16) || 0;
    const b = parseInt(clean.slice(4, 6), 16) || 0;
    return `rgba(${r}, ${g}, ${b}, ${opacity})`;
  }, [shadowColor, opacity]);

  const shadowValue = `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${rgbaColor}`;
  const cssCode = `box-shadow: ${shadowValue};`;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 p-10 sm:p-14">
          <div
            className="h-36 w-56 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 flex items-center justify-center text-sm font-medium text-slate-700 dark:text-slate-200"
            style={{ boxShadow: shadowValue }}
          >
            ตัวอย่างกล่องเงา
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
          {[
            { id: 'bs-x', label: `แนวนอน (X): ${x}px`, min: -60, max: 60, step: 1, value: x, onChange: setX },
            { id: 'bs-y', label: `แนวตั้ง (Y): ${y}px`, min: -60, max: 60, step: 1, value: y, onChange: setY },
            { id: 'bs-blur', label: `ความฟุ้ง (Blur): ${blur}px`, min: 0, max: 100, step: 1, value: blur, onChange: setBlur },
            { id: 'bs-spread', label: `การกระจาย (Spread): ${spread}px`, min: -40, max: 40, step: 1, value: spread, onChange: setSpread },
            { id: 'bs-opacity', label: `ความเข้มเงา: ${Math.round(opacity * 100)}%`, min: 0.05, max: 1, step: 0.05, value: opacity, onChange: setOpacity },
          ].map((ctrl) => (
            <div key={ctrl.id}>
              <label htmlFor={ctrl.id} className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                {ctrl.label}
              </label>
              <input
                id={ctrl.id}
                type="range"
                min={ctrl.min}
                max={ctrl.max}
                step={ctrl.step}
                value={ctrl.value}
                onChange={(e) => ctrl.onChange(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>
          ))}

          <div className="flex items-center justify-between gap-3">
            <div>
              <label htmlFor="bs-color" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                สีเงา
              </label>
              <input id="bs-color" type="color" value={shadowColor} onChange={(e) => setShadowColor(e.target.value)} className="h-9 w-16 rounded cursor-pointer" />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-200 cursor-pointer mt-4">
              <input type="checkbox" checked={inset} onChange={(e) => setInset(e.target.checked)} className="accent-teal-600" />
              <span>เงาด้านใน (Inset)</span>
            </label>
          </div>
        </div>

        <ResultBox title="โค้ด CSS Box Shadow" value={cssCode} mono />
      </div>
    </ToolLayout>
  );
}
