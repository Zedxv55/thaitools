import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';

interface BrandColor {
  id: string;
  name: string;
  hex: string;
}

export default function ColorPaletteCardMakerTool() {
  const tool = getToolBySlug('color-palette-card-maker')!;
  const [brandTitle, setBrandTitle] = useState('Brand Color System — ThaiTools');
  const [colors, setColors] = useState<BrandColor[]>([
    { id: 'c1', name: 'Primary Teal', hex: '#0D9488' },
    { id: 'c2', name: 'Deep Navy', hex: '#0F172A' },
    { id: 'c3', name: 'Accent Amber', hex: '#F59E0B' },
    { id: 'c4', name: 'Soft Slate', hex: '#F1F5F9' },
  ]);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 680;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 34px "Noto Sans Thai", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(brandTitle, 56, 76);

    const n = Math.max(1, colors.length);
    const gap = 20;
    const padX = 56;
    const cardW = (w - padX * 2 - gap * (n - 1)) / n;
    const cardY = 126;
    const cardH = 440;

    colors.forEach((c, idx) => {
      const x = padX + idx * (cardW + gap);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, cardY, cardW, cardH, 20);
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(x + 8, cardY + 8, cardW - 16, cardH - 120, 14);
      ctx.clip();
      ctx.fillStyle = c.hex;
      ctx.fillRect(x + 8, cardY + 8, cardW - 16, cardH - 120);
      ctx.restore();

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 22px "Noto Sans Thai", sans-serif';
      ctx.fillText(c.name || `Color ${idx + 1}`, x + 18, cardY + cardH - 68, cardW - 36);

      ctx.fillStyle = '#475569';
      ctx.font = '600 20px monospace';
      ctx.fillText(c.hex.toUpperCase(), x + 18, cardY + cardH - 34);
    });

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 18px "Noto Sans Thai", sans-serif';
    ctx.fillText('Generated Client-Side on ThaiTools', 56, h - 42);

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [brandTitle, colors]);

  const addColor = () => {
    if (colors.length >= 6) return;
    setColors((prev) => [...prev, { id: String(Date.now()), name: `Accent ${prev.length + 1}`, hex: '#6366F1' }]);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="palette-title" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ชื่อชุดสี / ชื่อแบรนด์
            </label>
            <input
              id="palette-title"
              type="text"
              value={brandTitle}
              onChange={(e) => setBrandTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="space-y-2">
            {colors.map((item) => (
              <div key={item.id} className="flex items-center gap-2">
                <input
                  type="color"
                  value={item.hex}
                  onChange={(e) =>
                    setColors((prev) => prev.map((c) => (c.id === item.id ? { ...c, hex: e.target.value } : c)))
                  }
                  className="h-10 w-12 shrink-0 rounded border border-slate-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={item.name}
                  onChange={(e) =>
                    setColors((prev) => prev.map((c) => (c.id === item.id ? { ...c, name: e.target.value } : c)))
                  }
                  placeholder="ชื่อสี"
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-sm text-slate-900 dark:text-white"
                />
                <span className="font-mono text-xs text-slate-600 dark:text-slate-300 w-16">{item.hex.toUpperCase()}</span>
                {colors.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setColors((prev) => prev.filter((c) => c.id !== item.id))}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                    aria-label="ลบสี"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {colors.length < 6 && (
            <button
              type="button"
              onClick={addColor}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-teal-500 px-3 py-2 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-teal-50 dark:hover:bg-teal-950/30"
            >
              <Plus className="h-4 w-4" />
              เพิ่มแถบสี (สูงสุด 6 สี)
            </button>
          )}

          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename="thaitools-color-palette-card.png"
              label="ดาวน์โหลดการ์ดชุดสี (.PNG)"
              className="w-full justify-center"
            />
          )}
        </div>

        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-center">
          <canvas ref={canvasRef} className="max-w-full h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    </ToolLayout>
  );
}
