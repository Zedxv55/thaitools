import { useCallback, useEffect, useRef, useState } from 'react';
import { Eraser, Pipette, RotateCcw, Sparkles, Undo2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  BeforeAfterSize,
  DownloadButton,
  ErrorBox,
  FileDropzone,
  ToolLayout,
} from '../../../components/shared';
import { canvasToBlob, loadImageFromFile, stripFileExtension } from '../../../utils/fileUtils';
import {
  applyBrushStrokeMask,
  compositeBrushMask,
  hexToRgb,
  rgbToHex,
  sampleEdgeBackgroundColor,
  type BackgroundRemovalMode,
  type RgbColor,
} from '../../../utils/backgroundRemoval';
import { removeSolidBackgroundAsync } from '../../../utils/backgroundRemovalAsync';

type ActivePointerTool = 'eyedropper' | 'erase' | 'restore';
type PreviewBgType = 'checker' | 'white' | 'dark' | 'custom';

export default function ImageBackgroundRemoverTool() {
  const tool = getToolBySlug('image-background-remover')!;

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [mode, setMode] = useState<BackgroundRemovalMode>('edge-flood');
  const [targetHex, setTargetHex] = useState<string>('#FFFFFF');
  const [tolerance, setTolerance] = useState<number>(22);
  const [feather, setFeather] = useState<number>(6);
  const [defringe, setDefringe] = useState<number>(45);

  const [activeTool, setActiveTool] = useState<ActivePointerTool>('eyedropper');
  const [brushSize, setBrushSize] = useState<number>(22);
  const [previewBg, setPreviewBg] = useState<PreviewBgType>('checker');
  const [customPreviewBg, setCustomPreviewBg] = useState<string>('#0F766E');

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultBlob, setResultBlob] = useState<Blob | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [removedPercent, setRemovedPercent] = useState<number>(0);
  const [undoDepth, setUndoDepth] = useState<number>(0);

  const originalDataRef = useRef<Uint8ClampedArray | null>(null);
  const autoProcessedRef = useRef<Uint8ClampedArray | null>(null);
  const brushMaskRef = useRef<Uint8Array | null>(null);
  const undoStackRef = useRef<Uint8Array[]>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  const exportCompositeAndPreview = useCallback(async (width: number, height: number) => {
    const processed = autoProcessedRef.current;
    const original = originalDataRef.current;
    const mask = brushMaskRef.current;
    const canvas = canvasRef.current;
    if (!processed || !original || !mask || !canvas) return;

    const finalPixels = compositeBrushMask(processed, original, mask);
    let transparentCount = 0;
    const total = width * height;
    for (let i = 0; i < total; i++) {
      if (finalPixels[i * 4 + 3] < 128) transparentCount++;
    }
    setRemovedPercent(total > 0 ? Math.round((transparentCount / total) * 100) : 0);

    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const imgData = ctx.createImageData(width, height);
    imgData.data.set(finalPixels);
    ctx.putImageData(imgData, 0, 0);

    try {
      const blob = await canvasToBlob(canvas, 'image/png');
      const nextUrl = URL.createObjectURL(blob);
      setResultBlob(blob);
      setResultUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return nextUrl;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างไฟล์ PNG ได้');
    }
  }, []);

  const runAutoRemoval = useCallback(
    async (
      width: number,
      height: number,
      opts: {
        targetColor: RgbColor;
        mode: BackgroundRemovalMode;
        tolerance: number;
        feather: number;
        defringe: number;
      },
    ) => {
      const original = originalDataRef.current;
      if (!original) return;
      setProcessing(true);
      setError(null);
      try {
        const res = await removeSolidBackgroundAsync(original, width, height, {
          targetColor: opts.targetColor,
          mode: opts.mode,
          tolerance: opts.tolerance,
          feather: opts.feather,
          defringe: opts.defringe,
        });
        autoProcessedRef.current = res.output;
        await exportCompositeAndPreview(width, height);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการลบพื้นหลัง');
      } finally {
        setProcessing(false);
      }
    },
    [exportCompositeAndPreview],
  );

  // Re-run automatic pass when settings change on an already loaded image
  useEffect(() => {
    if (!dimensions || !originalDataRef.current) return;
    const timer = window.setTimeout(() => {
      void runAutoRemoval(dimensions.width, dimensions.height, {
        targetColor: hexToRgb(targetHex),
        mode,
        tolerance,
        feather,
        defringe,
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [dimensions, targetHex, mode, tolerance, feather, defringe, runAutoRemoval]);

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError(null);
    let tempUrl = '';
    try {
      const loaded = await loadImageFromFile(file);
      tempUrl = loaded.objectUrl;
      // Cap ultra-large images safely at 2400px longest side to keep browser canvas fast
      const maxDim = 2400;
      const scale = Math.min(1, maxDim / Math.max(loaded.width, loaded.height));
      const w = Math.max(1, Math.round(loaded.width * scale));
      const h = Math.max(1, Math.round(loaded.height * scale));

      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d');
      if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับการวาด Canvas');
      ctx.drawImage(loaded.image, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const copy = new Uint8ClampedArray(imgData.data);
      const sampled = sampleEdgeBackgroundColor(copy, w, h);

      originalDataRef.current = copy;
      autoProcessedRef.current = new Uint8ClampedArray(copy);
      brushMaskRef.current = new Uint8Array(w * h);
      undoStackRef.current = [];
      setUndoDepth(0);

      setSourceFile(file);
      setTargetHex(rgbToHex(sampled));
      setDimensions({ width: w, height: h });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ไม่สามารถเปิดไฟล์ภาพได้');
    } finally {
      if (tempUrl) URL.revokeObjectURL(tempUrl);
    }
  };

  const getCanvasPoint = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const canvas = canvasRef.current;
    if (!canvas || !dimensions) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const x = ((clientX - rect.left) / rect.width) * dimensions.width;
    const y = ((clientY - rect.top) / rect.height) * dimensions.height;
    return {
      x: Math.max(0, Math.min(dimensions.width - 1, x)),
      y: Math.max(0, Math.min(dimensions.height - 1, y)),
    };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dimensions || !originalDataRef.current) return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;

    if (activeTool === 'eyedropper') {
      const px = Math.round(pt.x);
      const py = Math.round(pt.y);
      const off = (py * dimensions.width + px) * 4;
      const orig = originalDataRef.current;
      const picked = rgbToHex({ r: orig[off], g: orig[off + 1], b: orig[off + 2] });
      setTargetHex(picked);
      return;
    }

    if (!brushMaskRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    undoStackRef.current.push(new Uint8Array(brushMaskRef.current));
    if (undoStackRef.current.length > 20) {
      undoStackRef.current.shift();
    }
    setUndoDepth(undoStackRef.current.length);

    drawingRef.current = { active: true, lastX: pt.x, lastY: pt.y };
    brushMaskRef.current = applyBrushStrokeMask(
      brushMaskRef.current,
      dimensions.width,
      dimensions.height,
      pt.x,
      pt.y,
      pt.x,
      pt.y,
      brushSize,
      activeTool,
    );
    drawImmediatePreview();
  };

  const drawImmediatePreview = () => {
    const canvas = canvasRef.current;
    const processed = autoProcessedRef.current;
    const original = originalDataRef.current;
    const mask = brushMaskRef.current;
    if (!canvas || !processed || !original || !mask || !dimensions) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const finalPixels = compositeBrushMask(processed, original, mask);
    const imgData = ctx.createImageData(dimensions.width, dimensions.height);
    imgData.data.set(finalPixels);
    ctx.putImageData(imgData, 0, 0);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current.active || !dimensions || !brushMaskRef.current) return;
    if (activeTool !== 'erase' && activeTool !== 'restore') return;
    const pt = getCanvasPoint(e.clientX, e.clientY);
    if (!pt) return;

    brushMaskRef.current = applyBrushStrokeMask(
      brushMaskRef.current,
      dimensions.width,
      dimensions.height,
      drawingRef.current.lastX,
      drawingRef.current.lastY,
      pt.x,
      pt.y,
      brushSize,
      activeTool,
    );
    drawingRef.current.lastX = pt.x;
    drawingRef.current.lastY = pt.y;
    drawImmediatePreview();
  };

  const finishStroke = () => {
    if (!drawingRef.current.active || !dimensions) return;
    drawingRef.current.active = false;
    void exportCompositeAndPreview(dimensions.width, dimensions.height);
  };

  const handleUndoBrush = () => {
    if (!dimensions || undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    brushMaskRef.current = prev;
    setUndoDepth(undoStackRef.current.length);
    void exportCompositeAndPreview(dimensions.width, dimensions.height);
  };

  const handleResetBrush = () => {
    if (!dimensions || !brushMaskRef.current) return;
    undoStackRef.current.push(new Uint8Array(brushMaskRef.current));
    setUndoDepth(undoStackRef.current.length);
    brushMaskRef.current = new Uint8Array(dimensions.width * dimensions.height);
    void exportCompositeAndPreview(dimensions.width, dimensions.height);
  };

  const handleAutoDetectEdge = () => {
    if (!dimensions || !originalDataRef.current) return;
    const sampled = sampleEdgeBackgroundColor(originalDataRef.current, dimensions.width, dimensions.height);
    setTargetHex(rgbToHex(sampled));
  };

  const outputFilename = sourceFile ? `${stripFileExtension(sourceFile.name)}-no-bg.png` : 'removed-bg.png';

  const previewBgClass =
    previewBg === 'checker'
      ? 'bg-white [background-image:conic-gradient(#e2e8f0_90deg,#ffffff_90deg_180deg,#e2e8f0_180deg_270deg,#ffffff_270deg)] [background-size:20px_20px]'
      : previewBg === 'white'
        ? 'bg-white'
        : previewBg === 'dark'
          ? 'bg-slate-900'
          : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <FileDropzone
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          allowedExtensionsLabel="JPG, PNG, WEBP"
          onFilesSelected={handleFilesSelected}
        />

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 px-4 py-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          เหมาะกับภาพถ่ายสินค้า ภาพสตูดิโอ โลโก้ ลายเซ็น และภาพพื้นหลังสีเดียวหรือโทนใกล้เคียง ประมวลผลด้วย Pure Canvas + Web Worker ในเครื่อง 100% พร้อมแปรงลบและกู้คืนเก็บขอบด้วยมือ
        </div>

        <ErrorBox message={error} />

        {dimensions && (
          <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start">
            {/* Controls Column */}
            <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 p-4">
              <div>
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
                  วิธีตรวจจับพื้นหลัง
                </span>
                <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1">
                  <button
                    type="button"
                    onClick={() => setMode('edge-flood')}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      mode === 'edge-flood'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    เฉพาะขอบรอบภาพ
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('global-color')}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      mode === 'global-color'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    สีเดียวกันทั้งภาพ
                  </button>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label htmlFor="bg-target-hex" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    สีพื้นหลังที่ต้องการลบ
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoDetectEdge}
                    className="text-[11px] font-medium text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    ดูดสีขอบอัตโนมัติ
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    id="bg-target-hex"
                    type="color"
                    value={targetHex}
                    onChange={(e) => setTargetHex(e.target.value.toUpperCase())}
                    className="h-9 w-12 rounded-lg cursor-pointer border border-slate-300 dark:border-slate-700 bg-white"
                  />
                  <span className="font-mono-code text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {targetHex}
                  </span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  <label htmlFor="bg-tolerance">ความไวจับคู่สี (Tolerance)</label>
                  <span className="font-mono-code tabular-nums">{tolerance}</span>
                </div>
                <input
                  id="bg-tolerance"
                  type="range"
                  min={2}
                  max={80}
                  step={1}
                  value={tolerance}
                  onChange={(e) => setTolerance(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  <label htmlFor="bg-feather">ความนุ่มของขอบ (Feather)</label>
                  <span className="font-mono-code tabular-nums">{feather}</span>
                </div>
                <input
                  id="bg-feather"
                  type="range"
                  min={0}
                  max={25}
                  step={1}
                  value={feather}
                  onChange={(e) => setFeather(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  <label htmlFor="bg-defringe">ลดขอบสีค้าง (De-fringe)</label>
                  <span className="font-mono-code tabular-nums">{defringe}%</span>
                </div>
                <input
                  id="bg-defringe"
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={defringe}
                  onChange={(e) => setDefringe(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              {/* Pointer Tool Selector */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
                <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                  เครื่องมือเก็บรายละเอียดบนภาพ
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveTool('eyedropper')}
                    className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 px-1 text-[11px] font-medium transition-colors ${
                      activeTool === 'eyedropper'
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Pipette className="h-4 w-4" aria-hidden="true" />
                    <span>ดูดสี</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTool('erase')}
                    className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 px-1 text-[11px] font-medium transition-colors ${
                      activeTool === 'erase'
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Eraser className="h-4 w-4" aria-hidden="true" />
                    <span>แปรงลบ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTool('restore')}
                    className={`inline-flex flex-col items-center gap-1 rounded-xl border py-2 px-1 text-[11px] font-medium transition-colors ${
                      activeTool === 'restore'
                        ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>กู้คืนภาพ</span>
                  </button>
                </div>

                {(activeTool === 'erase' || activeTool === 'restore') && (
                  <div>
                    <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      <label htmlFor="bg-brush-size">ขนาดหัวแปรง</label>
                      <span className="font-mono-code tabular-nums">{brushSize} px</span>
                    </div>
                    <input
                      id="bg-brush-size"
                      type="range"
                      min={6}
                      max={80}
                      step={2}
                      value={brushSize}
                      onChange={(e) => setBrushSize(Number(e.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={undoDepth === 0}
                    onClick={handleUndoBrush}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ย้อนกลับ ({undoDepth})</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetBrush}
                    className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>รีเซ็ตแปรง</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Interactive Canvas Preview & Download */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400 mr-1">พื้นหลังพรีวิว:</span>
                  {(
                    [
                      { id: 'checker', label: 'โปร่งใส' },
                      { id: 'white', label: 'ขาว' },
                      { id: 'dark', label: 'ดำ' },
                      { id: 'custom', label: 'กำหนดสี' },
                    ] as const
                  ).map((bg) => (
                    <button
                      key={bg.id}
                      type="button"
                      onClick={() => setPreviewBg(bg.id)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                        previewBg === bg.id
                          ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {bg.label}
                    </button>
                  ))}
                  {previewBg === 'custom' && (
                    <input
                      type="color"
                      aria-label="เลือกสีพื้นหลังพรีวิว"
                      value={customPreviewBg}
                      onChange={(e) => setCustomPreviewBg(e.target.value)}
                      className="h-7 w-9 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                    />
                  )}
                </div>

                <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  {dimensions.width} × {dimensions.height} px · ลบพื้นหลังแล้ว {removedPercent}%
                </span>
              </div>

              <div
                className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 p-4 min-h-[320px] ${previewBgClass}`}
                style={previewBg === 'custom' ? { backgroundColor: customPreviewBg } : undefined}
              >
                <canvas
                  ref={canvasRef}
                  data-testid="bg-remover-canvas"
                  onPointerDown={handleCanvasPointerDown}
                  onPointerMove={handleCanvasPointerMove}
                  onPointerUp={finishStroke}
                  onPointerCancel={finishStroke}
                  className={`max-h-[460px] max-w-full w-auto h-auto touch-none select-none ${
                    activeTool === 'eyedropper' ? 'cursor-crosshair' : 'cursor-cell'
                  }`}
                />
                {processing && (
                  <div className="absolute inset-x-0 bottom-3 flex justify-center pointer-events-none">
                    <span className="rounded-lg bg-slate-900/80 px-3 py-1 text-xs font-medium text-white">
                      กำลังประมวลผลภาพ...
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/50 p-4">
                <BeforeAfterSize
                  beforeBytes={sourceFile?.size ?? 0}
                  afterBytes={resultBlob?.size ?? 0}
                />
                <DownloadButton
                  dataUrl={resultUrl}
                  filename={outputFilename}
                  label="ดาวน์โหลด PNG โปร่งใส"
                  disabled={!resultUrl || processing}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
