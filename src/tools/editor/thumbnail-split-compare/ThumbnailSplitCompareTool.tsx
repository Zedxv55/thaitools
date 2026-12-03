import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { downloadBlob } from '../../../utils/fileUtils';

export default function ThumbnailSplitCompareTool() {
  const tool = getToolBySlug('thumbnail-split-compare')!;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [beforeImg, setBeforeImg] = useState<HTMLImageElement | null>(null);
  const [afterImg, setAfterImg] = useState<HTMLImageElement | null>(null);
  const [splitPercent, setSplitPercent] = useState(50);
  const [beforeLabel, setBeforeLabel] = useState('BEFORE');
  const [afterLabel, setAfterLabel] = useState('AFTER');

  const loadImage = (file: File, setter: (img: HTMLImageElement) => void) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setter(img);
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 675;
    canvas.width = w;
    canvas.height = h;
    const splitX = Math.round((w * splitPercent) / 100);

    // Draw Left (Before)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, h);
    ctx.clip();
    if (beforeImg) {
      ctx.drawImage(beforeImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('อัปโหลดภาพ "ก่อนทำ" (Before)', w * 0.28, h / 2);
    }
    ctx.restore();

    // Draw Right (After)
    ctx.save();
    ctx.beginPath();
    ctx.rect(splitX, 0, w - splitX, h);
    ctx.clip();
    if (afterImg) {
      ctx.drawImage(afterImg, 0, 0, w, h);
    } else {
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#f0fdfa';
      ctx.font = 'bold 34px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('อัปโหลดภาพ "หลังทำ" (After)', w * 0.72, h / 2);
    }
    ctx.restore();

    // Divider line
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(splitX - 3, 0, 6, h);

    // Badges
    if (beforeLabel.trim()) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
      ctx.fillRect(24, 24, 150, 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(beforeLabel.trim(), 99, 53);
    }
    if (afterLabel.trim()) {
      ctx.fillStyle = 'rgba(15, 118, 110, 0.9)';
      ctx.fillRect(w - 174, 24, 150, 44);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(afterLabel.trim(), w - 99, 53);
    }
  }, [beforeImg, afterImg, splitPercent, beforeLabel, afterLabel]);

  const handleDownload = () => {
    canvasRef.current?.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'before-after-comparison.png');
    }, 'image/png');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FileDropzone
            accept="image/*"
            title="เลือกภาพฝั่งซ้าย (Before)"
            onFilesSelected={(files) => files[0] && loadImage(files[0], setBeforeImg)}
          />
          <FileDropzone
            accept="image/*"
            title="เลือกภาพฝั่งขวา (After)"
            onFilesSelected={(files) => files[0] && loadImage(files[0], setAfterImg)}
          />
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="sc-split" className="block text-sm font-medium mb-1">
              ตำแหน่งเส้นแบ่ง ({splitPercent}%)
            </label>
            <input
              id="sc-split"
              type="range"
              min={10}
              max={90}
              value={splitPercent}
              onChange={(e) => setSplitPercent(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>
          <div>
            <label htmlFor="sc-blabel" className="block text-sm font-medium mb-1">ป้ายฝั่งซ้าย</label>
            <input
              id="sc-blabel"
              type="text"
              value={beforeLabel}
              onChange={(e) => setBeforeLabel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="sc-alabel" className="block text-sm font-medium mb-1">ป้ายฝั่งขวา</label>
            <input
              id="sc-alabel"
              type="text"
              value={afterLabel}
              onChange={(e) => setAfterLabel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
            />
          </div>
        </div>

        <ResultBox
          title="ภาพเปรียบเทียบ Before / After (1200×675 px)"
          actions={
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              บันทึกเป็น PNG
            </button>
          }
        >
          <canvas ref={canvasRef} className="w-full h-auto rounded-lg border border-slate-200 dark:border-slate-700" />
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
