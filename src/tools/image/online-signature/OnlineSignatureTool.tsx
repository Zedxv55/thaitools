import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { canvasToBlob } from '../../../utils/fileUtils';

const PEN_COLORS = [
  { label: 'น้ำเงินหมึกปากกา', value: '#1e3a8a' },
  { label: 'ดำคมชัด', value: '#0f172a' },
  { label: 'แดงตรวจงาน', value: '#b91c1c' },
];

export default function OnlineSignatureTool() {
  const tool = getToolBySlug('online-signature')!;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const [penColor, setPenColor] = useState<string>('#1e3a8a');
  const [lineWidth, setLineWidth] = useState<number>(4);
  const [trimWhitespace, setTrimWhitespace] = useState<boolean>(true);
  const [hasStroke, setHasStroke] = useState<boolean>(false);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = 900;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
    }
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    drawingRef.current = true;
    setError(null);
    setResultBlob(null);
    ctx.strokeStyle = penColor;
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const pt = getPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    setHasStroke(true);
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    setHasStroke(false);
    setResultBlob(null);
    setError(null);
  };

  const handleExport = async () => {
    setError(null);
    const canvas = canvasRef.current;
    if (!canvas || !hasStroke) {
      setError('กรุณาวาดลายเซ็นลงในกรอบก่อนส่งออกเป็นไฟล์ PNG');
      return;
    }

    try {
      if (!trimWhitespace) {
        const blob = await canvasToBlob(canvas, 'image/png');
        setResultBlob(blob);
        return;
      }

      const ctx = canvas.getContext('2d')!;
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      let minX = canvas.width;
      let minY = canvas.height;
      let maxX = 0;
      let maxY = 0;

      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const alpha = imgData.data[(y * canvas.width + x) * 4 + 3];
          if (alpha > 0) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        setError('ไม่พบเส้นลายเซ็น กรุณาลองวาดใหม่อีกครั้ง');
        return;
      }

      const pad = 20;
      const sx = Math.max(0, minX - pad);
      const sy = Math.max(0, minY - pad);
      const sw = Math.min(canvas.width - sx, maxX - minX + pad * 2);
      const sh = Math.min(canvas.height - sy, maxY - minY + pad * 2);

      const trimmed = document.createElement('canvas');
      trimmed.width = sw;
      trimmed.height = sh;
      trimmed.getContext('2d')!.drawImage(canvas, sx, sy, sw, sh, 0, 0, sw, sh);
      const blob = await canvasToBlob(trimmed, 'image/png');
      setResultBlob(blob);
    } catch {
      setError('ไม่สามารถสร้างไฟล์ลายเซ็นได้');
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">สีปากกา:</span>
            {PEN_COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                onClick={() => setPenColor(c.value)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  penColor === c.value
                    ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                }`}
              >
                <span className="h-3 w-3 rounded-full" style={{ backgroundColor: c.value }} />
                <span>{c.label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sig-width" className="text-xs font-medium text-slate-700 dark:text-slate-300">
              ความหนาเส้น ({lineWidth}px)
            </label>
            <input
              id="sig-width"
              type="range"
              min={2}
              max={10}
              value={lineWidth}
              onChange={(e) => setLineWidth(Number(e.target.value))}
              className="w-28 accent-teal-600"
            />
          </div>
        </div>

        <div className="rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-[linear-gradient(45deg,#f8fafc_25%,transparent_25%),linear-gradient(-45deg,#f8fafc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#f8fafc_75%),linear-gradient(-45deg,transparent_75%,#f8fafc_75%)] bg-[length:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0] bg-white p-2">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="w-full h-56 sm:h-64 touch-none cursor-crosshair rounded-lg"
          />
          <p className="text-center text-xs text-slate-500 py-1">
            ใช้เมาส์ ปากกาสไตลัส หรือนิ้วเซ็นชื่อในพื้นที่ด้านบน (พื้นหลังโปร่งใส 100%)
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={trimWhitespace}
              onChange={(e) => setTrimWhitespace(e.target.checked)}
              className="h-4 w-4 accent-teal-600 rounded"
            />
            <span>ตัดขอบใสส่วนเกินอัตโนมัติ (Auto-Trim)</span>
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              ล้างกระดาน
            </button>
            <button
              type="button"
              onClick={() => void handleExport()}
              className="rounded-lg bg-teal-600 hover:bg-teal-700 px-5 py-2 text-sm font-medium text-white"
            >
              สร้างไฟล์ PNG โปร่งใส
            </button>
            {resultBlob && <DownloadButton blob={resultBlob} filename="signature-transparent.png" label="ดาวน์โหลด PNG" />}
          </div>
        </div>

        <ErrorBox message={error} />
      </div>
    </ToolLayout>
  );
}
