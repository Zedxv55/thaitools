import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { COLLAGE_PRESETS, computeCollageCells } from '../../../utils/editorStudioUtils';

interface LoadedSlotImg {
  id: string;
  url: string;
  img: HTMLImageElement;
  name: string;
}

export default function PhotoCollageMakerTool() {
  const tool = getToolBySlug('photo-collage-maker')!;
  const [presetId, setPresetId] = useState<string>('4g');
  const [aspect, setAspect] = useState<'1:1' | '4:5' | '16:9'>('1:1');
  const [gap, setGap] = useState(16);
  const [padding, setPadding] = useState(24);
  const [radius, setRadius] = useState(16);
  const [bgColor, setBgColor] = useState('#ffffff');
  const [items, setItems] = useState<LoadedSlotImg[]>([]);
  const [error, setError] = useState('');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const preset = COLLAGE_PRESETS.find((p) => p.id === presetId) ?? COLLAGE_PRESETS[3];

  const handleFilesSelected = (files: File[]) => {
    setError('');
    files.slice(0, 9).forEach((file) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setItems((prev) =>
          [...prev, { id: `${Date.now()}-${Math.random()}`, url, img, name: file.name }].slice(0, 9),
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        setError('ไฟล์ภาพบางรายการไม่สามารถอ่านได้');
      };
      img.src = url;
    });
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasW = 1080;
    const canvasH = aspect === '1:1' ? 1080 : aspect === '4:5' ? 1350 : 608;
    canvas.width = canvasW;
    canvas.height = canvasH;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const cells = computeCollageCells({
      canvasW,
      canvasH,
      cols: preset.cols,
      rows: preset.rows,
      gap,
      padding,
    });

    cells.forEach((cell, idx) => {
      ctx.save();
      ctx.beginPath();
      const r = Math.min(radius, cell.w / 2, cell.h / 2);
      ctx.roundRect(cell.x, cell.y, cell.w, cell.h, r);
      ctx.clip();

      const slot = items[idx];
      if (slot) {
        const img = slot.img;
        const scale = Math.max(cell.w / img.naturalWidth, cell.h / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = cell.x + (cell.w - dw) / 2;
        const dy = cell.y + (cell.h - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
      } else {
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(cell.x, cell.y, cell.w, cell.h);
        ctx.fillStyle = '#64748b';
        ctx.font = '600 28px "Noto Sans Thai", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`ช่องที่ ${idx + 1}`, cell.x + cell.w / 2, cell.y + cell.h / 2);
      }
      ctx.restore();
    });

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [items, preset, aspect, gap, padding, radius, bgColor]);

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.url);
      return prev.filter((i) => i.id !== id);
    });
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        {error && <ErrorBox message={error} />}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <FileDropzone
              accept="image/*"
              multiple
              onFilesSelected={handleFilesSelected}
              title="อัปโหลดภาพสำหรับจัดคอลลาจ (สูงสุด 9 รูป)"
              subtitle="ลากมาวางพร้อมกันหลายไฟล์ได้ ภาพจะจัดลงช่องตามลำดับอัตโนมัติ"
            />

            {items.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  รูปภาพที่เลือก ({items.length} รูป)
                </p>
                <div className="flex flex-wrap gap-2">
                  {items.map((item, i) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-xs"
                    >
                      <span className="font-bold text-teal-700 dark:text-teal-400">#{i + 1}</span>
                      <span className="max-w-[110px] truncate text-slate-700 dark:text-slate-200">{item.name}</span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        aria-label={`ลบรูปที่ ${i + 1}`}
                        className="text-rose-600 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label htmlFor="collage-layout" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                รูปแบบตาราง (Grid Layout)
              </label>
              <select
                id="collage-layout"
                value={presetId}
                onChange={(e) => setPresetId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                {COLLAGE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                สัดส่วนภาพ
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['1:1', '4:5', '16:9'] as const).map((ratio) => (
                  <button
                    key={ratio}
                    type="button"
                    onClick={() => setAspect(ratio)}
                    className={`rounded-lg border px-2 py-2 text-xs font-medium ${
                      aspect === ratio
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">ระยะห่าง ({gap} px)</label>
                <input type="range" min={0} max={48} value={gap} onChange={(e) => setGap(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">ขอบรอบนอก ({padding} px)</label>
                <input type="range" min={0} max={64} value={padding} onChange={(e) => setPadding(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">มุมโค้ง ({radius} px)</label>
                <input type="range" min={0} max={60} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="w-full accent-teal-600" />
              </div>
              <div>
                <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีพื้นหลังกรอบ</label>
                <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 dark:border-slate-700 cursor-pointer" />
              </div>
            </div>

            {outputBlob && (
              <DownloadButton
                blob={outputBlob}
                filename={`thaitools-collage-${preset.id}.png`}
                label="ดาวน์โหลดภาพคอลลาจ (.PNG)"
                className="w-full justify-center"
              />
            )}
          </div>

          <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
            <canvas ref={canvasRef} className="max-w-full max-h-[520px] w-auto h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
