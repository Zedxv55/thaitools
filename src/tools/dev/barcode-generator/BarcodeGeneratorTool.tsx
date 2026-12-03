import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ToolLayout } from '../../../components/shared';

type BarcodeFormat = 'CODE128' | 'EAN13' | 'CODE39' | 'ITF14';

export default function BarcodeGeneratorTool() {
  const tool = getToolBySlug('barcode-generator')!;
  const [value, setValue] = useState('THAITOOLS-2026');
  const [format, setFormat] = useState<BarcodeFormat>('CODE128');
  const [displayValue, setDisplayValue] = useState(true);
  const [barWidth, setBarWidth] = useState(2);
  const [height, setHeight] = useState(90);
  const [error, setError] = useState<string | null>(null);
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [pngDataUrl, setPngDataUrl] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      if (!svgRef.current || !value.trim()) {
        setError(null);
        setSvgMarkup('');
        setPngDataUrl(null);
        return;
      }
      try {
        const JsBarcode = (await import('jsbarcode')).default;
        if (!active || !svgRef.current) return;
        JsBarcode(svgRef.current, value.trim(), {
          format,
          width: barWidth,
          height,
          displayValue,
          margin: 12,
          background: '#ffffff',
          lineColor: '#0f172a',
        });
        setError(null);

        const serialized = new XMLSerializer().serializeToString(svgRef.current);
        setSvgMarkup(serialized);

        // Render PNG version via offscreen canvas
        const img = new Image();
        const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width * 2;
          canvas.height = img.height * 2;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            if (active) setPngDataUrl(canvas.toDataURL('image/png'));
          }
          URL.revokeObjectURL(svgUrl);
        };
        img.src = svgUrl;
      } catch {
        if (active) {
          setError(
            format === 'EAN13'
              ? 'รูปแบบ EAN-13 ต้องใช้ตัวเลข 12 หรือ 13 หลัก (มี Check Digit ถูกต้อง)'
              : 'ค่าบาร์โค้ดไม่สอดคล้องกับรูปแบบที่เลือก กรุณาตรวจสอบตัวอักษร',
          );
          setPngDataUrl(null);
          setSvgMarkup('');
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [value, format, displayValue, barWidth, height]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="bc-val" className="block text-sm font-medium mb-1">
              ข้อมูลบาร์โค้ด
            </label>
            <input
              id="bc-val"
              type="text"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm"
            />
          </div>

          <div>
            <label htmlFor="bc-fmt" className="block text-sm font-medium mb-1">
              มาตรฐานบาร์โค้ด
            </label>
            <select
              id="bc-fmt"
              value={format}
              onChange={(e) => {
                const next = e.target.value as BarcodeFormat;
                setFormat(next);
                if (next === 'EAN13' && !/^\d{12,13}$/.test(value)) setValue('885123456789');
                if (next === 'ITF14' && !/^\d{13,14}$/.test(value)) setValue('12345678901231');
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="CODE128">Code 128 (ตัวอักษร+ตัวเลขทั่วไป)</option>
              <option value="EAN13">EAN-13 (บาร์โค้ดสินค้า 13 หลัก)</option>
              <option value="CODE39">Code 39 (พัสดุ/คลังสินค้า)</option>
              <option value="ITF14">ITF-14 (ลังสินค้า 14 หลัก)</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer self-end pb-2">
            <input type="checkbox" checked={displayValue} onChange={(e) => setDisplayValue(e.target.checked)} className="accent-teal-600" />
            <span>แสดงข้อความใต้บาร์โค้ด</span>
          </label>

          <div>
            <label htmlFor="bc-width" className="block text-xs font-medium mb-1">ความหนาเส้น ({barWidth}px)</label>
            <input id="bc-width" type="range" min={1} max={4} step={0.5} value={barWidth} onChange={(e) => setBarWidth(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <label htmlFor="bc-height" className="block text-xs font-medium mb-1">ความสูง ({height}px)</label>
            <input id="bc-height" type="range" min={40} max={160} step={5} value={height} onChange={(e) => setHeight(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
        </div>

        <ErrorBox message={error} />

        <div className="flex flex-col items-center justify-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white p-6">
          <svg ref={svgRef} className={error || !value.trim() ? 'hidden' : 'max-w-full h-auto'} />
          {!error && svgMarkup && (
            <div className="flex flex-wrap items-center gap-3">
              <DownloadButton dataUrl={pngDataUrl} filename={`barcode-${format.toLowerCase()}.png`} label="ดาวน์โหลด PNG" />
              <DownloadButton
                blob={new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })}
                filename={`barcode-${format.toLowerCase()}.svg`}
                label="ดาวน์โหลด SVG"
                variant="secondary"
              />
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
