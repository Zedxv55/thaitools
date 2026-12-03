import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { parseAndConvertColor } from '../../../utils/devUtils';

export default function ColorConverterTool() {
  const tool = getToolBySlug('color-converter')!;
  const [input, setInput] = useState('#0D9488');

  const parsed = useMemo(() => parseAndConvertColor(input), [input]);

  const formats = parsed
    ? [
        { label: 'HEX', value: parsed.hex },
        { label: 'RGB', value: parsed.rgbString },
        { label: 'HSL', value: parsed.hslString },
        { label: 'CMYK', value: parsed.cmykString },
      ]
    : [];

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-4 items-center">
          <div className="flex flex-col items-center gap-2">
            <label htmlFor="color-picker-native" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              จิ้มสี (Picker)
            </label>
            <input
              id="color-picker-native"
              type="color"
              value={parsed?.hex ?? '#0D9488'}
              onChange={(e) => setInput(e.target.value.toUpperCase())}
              className="h-14 w-full cursor-pointer rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-1"
            />
          </div>

          <div>
            <label htmlFor="color-code-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ระบุรหัสสี (HEX เช่น #0D9488, #0AF หรือ rgb(13, 148, 136))
            </label>
            <input
              id="color-code-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="#0D9488 หรือ rgb(13, 148, 136)"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-4 py-2.5 font-mono-code text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>
        </div>

        {!parsed && (
          <ErrorBox message="รูปแบบสีไม่ถูกต้อง กรุณากรอกรหัส HEX (เช่น #0D9488) หรือ RGB (เช่น rgb(13, 148, 136))" />
        )}

        {parsed && (
          <>
            <div
              className="h-28 w-full rounded-2xl border border-slate-200 dark:border-slate-800 flex items-end justify-between p-4"
              style={{ backgroundColor: parsed.hex }}
            >
              <span className="rounded-lg bg-white/90 dark:bg-slate-950/90 px-3 py-1 font-mono-code text-xs font-semibold text-slate-900 dark:text-white">
                {parsed.hex}
              </span>
              <span className="rounded-lg bg-white/90 dark:bg-slate-950/90 px-3 py-1 font-mono-code text-xs text-slate-700 dark:text-slate-200">
                {parsed.rgbString}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {formats.map((f) => (
                <div
                  key={f.label}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3.5"
                >
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{f.label}</p>
                    <p className="mt-0.5 font-mono-code text-sm font-semibold text-slate-900 dark:text-white">
                      {f.value}
                    </p>
                  </div>
                  <CopyButton text={f.value} size="sm" />
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </ToolLayout>
  );
}
