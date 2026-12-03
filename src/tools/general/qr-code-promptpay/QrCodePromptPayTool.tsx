import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, ImagePlus, ShieldCheck, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  CopyButton,
  DownloadButton,
  ErrorBox,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { generatePromptPayPayload } from '../../../utils/promptpay';
import { removeSolidBackgroundBuffer } from '../../../utils/backgroundRemoval';
import { loadImageFromFile } from '../../../utils/fileUtils';

type QrMode = 'promptpay' | 'text';
type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';
type LogoShape = 'circle' | 'rounded' | 'square';

interface ProcessedLogo {
  dataUrl: string;
  width: number;
  height: number;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('ไม่สามารถโหลดภาพโลโก้ได้'));
    img.src = src;
  });
}

function embedLogoInSvg(
  baseSvg: string,
  logo: ProcessedLogo,
  options: {
    sizeRatio: number;
    showBg: boolean;
    bgColor: string;
    shape: LogoShape;
    paddingPx: number;
    canvasSizePx: number;
  },
): string {
  const vbMatch = baseSvg.match(/viewBox="0\s+0\s+([0-9.]+)\s+([0-9.]+)"/);
  const vbW = vbMatch ? Number(vbMatch[1]) : options.canvasSizePx;
  const vbH = vbMatch ? Number(vbMatch[2]) : options.canvasSizePx;
  const vbSize = Math.min(vbW, vbH);
  const scaleToVb = vbSize / options.canvasSizePx;

  const boxSize = vbSize * options.sizeRatio;
  const padVb = options.paddingPx * scaleToVb;
  const boxX = (vbW - boxSize) / 2;
  const boxY = (vbH - boxSize) / 2;
  const innerSize = Math.max(0.5, boxSize - padVb * 2);
  const cx = vbW / 2;
  const cy = vbH / 2;

  const aspect = logo.width > 0 && logo.height > 0 ? logo.width / logo.height : 1;
  let drawW = innerSize;
  let drawH = innerSize;
  if (aspect > 1) {
    drawH = innerSize / aspect;
  } else if (aspect < 1) {
    drawW = innerSize * aspect;
  }
  const imgX = cx - drawW / 2;
  const imgY = cy - drawH / 2;

  const cornerRadius = boxSize * 0.2;
  const clipId = 'tt-qr-logo-clip';

  let clipShape = '';
  let bgShape = '';
  if (options.shape === 'circle') {
    clipShape = `<circle cx="${cx}" cy="${cy}" r="${boxSize / 2}" />`;
    bgShape = options.showBg
      ? `<circle cx="${cx}" cy="${cy}" r="${boxSize / 2}" fill="${options.bgColor}" />`
      : '';
  } else if (options.shape === 'rounded') {
    clipShape = `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" rx="${cornerRadius}" ry="${cornerRadius}" />`;
    bgShape = options.showBg
      ? `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" rx="${cornerRadius}" ry="${cornerRadius}" fill="${options.bgColor}" />`
      : '';
  } else {
    clipShape = `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" />`;
    bgShape = options.showBg
      ? `<rect x="${boxX}" y="${boxY}" width="${boxSize}" height="${boxSize}" fill="${options.bgColor}" />`
      : '';
  }

  const injection = `
  <defs>
    <clipPath id="${clipId}">${clipShape}</clipPath>
  </defs>
  <g>
    ${bgShape}
    <image href="${logo.dataUrl}" x="${imgX}" y="${imgY}" width="${drawW}" height="${drawH}" preserveAspectRatio="xMidYMid meet" clip-path="url(#${clipId})" />
  </g>
</svg>`;

  return baseSvg.replace(/<\/svg>\s*$/i, injection);
}

export default function QrCodePromptPayTool() {
  const tool = getToolBySlug('qr-code-promptpay')!;
  const [mode, setMode] = useState<QrMode>('promptpay');
  const [ppTarget, setPpTarget] = useState<string>('0812345678');
  const [ppAmount, setPpAmount] = useState<string>('150');
  const [textInput, setTextInput] = useState<string>('https://thaitools.zeetos.workers.dev');

  const [size, setSize] = useState<number>(512);
  const [fgColor, setFgColor] = useState<string>('#0F172A');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>('M');

  // Center Logo customization states
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoSizePct, setLogoSizePct] = useState<number>(20);
  const [logoShowBg, setLogoShowBg] = useState<boolean>(true);
  const [logoBgColor, setLogoBgColor] = useState<string>('#FFFFFF');
  const [logoShape, setLogoShape] = useState<LogoShape>('rounded');
  const [logoPadding, setLogoPadding] = useState<number>(6);
  const [removeLogoSolidBg, setRemoveLogoSolidBg] = useState<boolean>(false);
  const [removeBgTolerance, setRemoveBgTolerance] = useState<number>(20);
  const [processedLogo, setProcessedLogo] = useState<ProcessedLogo | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);
  const [scanCheck, setScanCheck] = useState<{ ok: boolean; message: string } | null>(null);

  // Force Error Correction Level H when a center logo is attached
  const effectiveEcLevel: ErrorCorrection = logoFile ? 'H' : ecLevel;

  const payloadOutcome = useMemo(() => {
    if (mode === 'text') {
      if (!textInput.trim()) {
        return { payload: '', error: 'กรุณากรอกข้อความหรือลิงก์ URL เพื่อสร้าง QR Code' };
      }
      return { payload: textInput, error: null };
    }

    const amt = ppAmount.trim() ? Number(ppAmount) : undefined;
    if (ppAmount.trim() && Number.isNaN(amt)) {
      return { payload: '', error: 'จำนวนเงินต้องเป็นตัวเลขที่ถูกต้อง' };
    }

    try {
      const res = generatePromptPayPayload({ target: ppTarget, amount: amt });
      return { payload: res.payload, error: null };
    } catch (err) {
      return {
        payload: '',
        error: err instanceof Error ? err.message : 'ไม่สามารถสร้างรหัส PromptPay ได้',
      };
    }
  }, [mode, ppTarget, ppAmount, textInput]);

  // Process uploaded logo (normalize to raster PNG data URL & optionally strip solid background)
  useEffect(() => {
    if (!logoFile) {
      setProcessedLogo(null);
      setLogoError(null);
      return;
    }

    let cancelled = false;
    let tempUrl = '';

    const processLogo = async () => {
      try {
        const loaded = await loadImageFromFile(logoFile);
        tempUrl = loaded.objectUrl;
        const rawW = loaded.width || 512;
        const rawH = loaded.height || 512;
        const maxDim = 512;
        const scale = Math.min(1, maxDim / Math.max(rawW, rawH));
        const targetW = Math.max(1, Math.round(rawW * scale));
        const targetH = Math.max(1, Math.round(rawH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('เบราว์เซอร์ไม่รองรับการวาด Canvas');
        ctx.drawImage(loaded.image, 0, 0, targetW, targetH);

        if (removeLogoSolidBg) {
          const imgData = ctx.getImageData(0, 0, targetW, targetH);
          const { output } = removeSolidBackgroundBuffer(imgData.data, targetW, targetH, {
            mode: 'edge-flood',
            tolerance: removeBgTolerance,
            feather: 5,
            defringe: 45,
          });
          imgData.data.set(output);
          ctx.putImageData(imgData, 0, 0);
        }

        const dataUrl = canvas.toDataURL('image/png');
        if (!cancelled) {
          setProcessedLogo({ dataUrl, width: targetW, height: targetH });
          setLogoError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setProcessedLogo(null);
          setLogoError(err instanceof Error ? err.message : 'ไม่สามารถประมวลผลไฟล์โลโก้ได้');
        }
      } finally {
        if (tempUrl) URL.revokeObjectURL(tempUrl);
      }
    };

    void processLogo();
    return () => {
      cancelled = true;
    };
  }, [logoFile, removeLogoSolidBg, removeBgTolerance]);

  // Render QR PNG (with logo overlay on canvas), SVG (with embedded logo), and jsQR readability test
  useEffect(() => {
    let cancelled = false;

    const renderQr = async () => {
      if (!payloadOutcome.payload) {
        setPngDataUrl('');
        setSvgMarkup('');
        setScanCheck(null);
        return;
      }

      try {
        const QRCode = await import('qrcode');
        const opts = {
          width: size,
          margin: 2,
          errorCorrectionLevel: effectiveEcLevel,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        };

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        await QRCode.toCanvas(canvas, payloadOutcome.payload, opts);

        const baseSvg = await QRCode.toString(payloadOutcome.payload, { ...opts, type: 'svg' });
        let finalSvg = baseSvg;

        if (processedLogo) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            const logoImg = await loadImageElement(processedLogo.dataUrl);
            const ratio = logoSizePct / 100;
            const boxSize = Math.round(size * ratio);
            const scaledPadding = Math.round((logoPadding * size) / 320);
            const boxX = (size - boxSize) / 2;
            const boxY = (size - boxSize) / 2;
            const innerSize = Math.max(8, boxSize - scaledPadding * 2);
            const cx = size / 2;
            const cy = size / 2;

            ctx.save();
            if (logoShape === 'circle') {
              ctx.beginPath();
              ctx.arc(cx, cy, boxSize / 2, 0, Math.PI * 2);
              ctx.closePath();
            } else if (logoShape === 'rounded') {
              drawRoundedRectPath(ctx, boxX, boxY, boxSize, boxSize, boxSize * 0.2);
            } else {
              ctx.beginPath();
              ctx.rect(boxX, boxY, boxSize, boxSize);
              ctx.closePath();
            }

            if (logoShowBg) {
              ctx.fillStyle = logoBgColor;
              ctx.fill();
            }
            ctx.clip();

            const aspect =
              processedLogo.width > 0 && processedLogo.height > 0
                ? processedLogo.width / processedLogo.height
                : 1;
            let drawW = innerSize;
            let drawH = innerSize;
            if (aspect > 1) {
              drawH = innerSize / aspect;
            } else if (aspect < 1) {
              drawW = innerSize * aspect;
            }
            ctx.drawImage(logoImg, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
            ctx.restore();

            finalSvg = embedLogoInSvg(baseSvg, processedLogo, {
              sizeRatio: ratio,
              showBg: logoShowBg,
              bgColor: logoBgColor,
              shape: logoShape,
              paddingPx: scaledPadding,
              canvasSizePx: size,
            });
          }
        }

        // Verify final canvas readability using jsQR
        const ctx = canvas.getContext('2d');
        let nextScanCheck: { ok: boolean; message: string } | null = null;
        if (ctx) {
          const { default: jsQR } = await import('jsqr');
          const imgData = ctx.getImageData(0, 0, size, size);
          const decoded = jsQR(imgData.data, size, size, { inversionAttempts: 'attemptBoth' });
          if (decoded && decoded.data === payloadOutcome.payload) {
            nextScanCheck = {
              ok: true,
              message: 'ทดสอบสแกนด้วย jsQR ผ่านจริง — ข้อมูลตรงกับต้นฉบับ 100%',
            };
          } else {
            nextScanCheck = {
              ok: false,
              message:
                'คำเตือน: ระบบสแกนอัตโนมัติ (jsQR) อ่านรหัสไม่สำเร็จ ลองลดขนาดโลโก้ เปิดกรอบพื้นหลังขาว หรือเพิ่มความต่างสีระหว่างจุด QR กับพื้นหลัง',
            };
          }
        }

        const png = canvas.toDataURL('image/png');
        if (!cancelled) {
          setPngDataUrl(png);
          setSvgMarkup(finalSvg);
          setScanCheck(nextScanCheck);
          setRenderError(null);
        }
      } catch {
        if (!cancelled) {
          setRenderError('ข้อมูลยาวเกินขีดจำกัดของ QR Code กรุณาลดข้อความลง');
        }
      }
    };

    void renderQr();
    return () => {
      cancelled = true;
    };
  }, [
    payloadOutcome.payload,
    size,
    fgColor,
    bgColor,
    effectiveEcLevel,
    processedLogo,
    logoSizePct,
    logoShowBg,
    logoBgColor,
    logoShape,
    logoPadding,
  ]);

  const handleLogoFileSelected = (file: File | undefined) => {
    if (!file) return;
    setLogoFile(file);
    setEcLevel('H');
  };

  const handleRemoveLogo = () => {
    setLogoFile(null);
    setProcessedLogo(null);
    setLogoError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    triggerBlobDownload(blob, mode === 'promptpay' ? 'promptpay-qr.svg' : 'qrcode.svg');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1 gap-1">
          <button
            type="button"
            onClick={() => setMode('promptpay')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'promptpay'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            PromptPay (พร้อมเพย์)
          </button>
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`rounded-lg px-4 py-2 text-xs sm:text-sm font-medium transition-colors ${
              mode === 'text'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            ลิงก์ URL / ข้อความทั่วไป
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6 items-start">
          {/* Left Form */}
          <div className="space-y-5">
            {mode === 'promptpay' ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="pp-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    เบอร์มือถือ (10 หลัก) / เลขบัตรประชาชน (13 หลัก) / e-Wallet (15 หลัก)
                  </label>
                  <input
                    id="pp-target"
                    type="text"
                    value={ppTarget}
                    onChange={(e) => setPpTarget(e.target.value)}
                    placeholder="เช่น 0812345678 หรือ 1234567890123"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="pp-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    จำนวนเงิน (บาท) — เว้นว่างได้ถ้าให้ผู้โอนกรอกเอง
                  </label>
                  <input
                    id="pp-amount"
                    type="number"
                    min={0}
                    step="0.01"
                    value={ppAmount}
                    onChange={(e) => setPpAmount(e.target.value)}
                    placeholder="เช่น 150.00"
                    className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-base font-mono-code tabular-nums text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label htmlFor="qr-text" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  ข้อความหรือ URL ที่ต้องการแปลงเป็น QR Code
                </label>
                <textarea
                  id="qr-text"
                  rows={4}
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-white"
                />
              </div>
            )}

            {/* Styling Options */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
              <div>
                <label htmlFor="qr-fg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  สี QR
                </label>
                <input
                  id="qr-fg"
                  type="color"
                  value={fgColor}
                  onChange={(e) => setFgColor(e.target.value)}
                  className="h-9 w-full rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="qr-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  สีพื้นหลัง
                </label>
                <input
                  id="qr-bg"
                  type="color"
                  value={bgColor}
                  onChange={(e) => setBgColor(e.target.value)}
                  className="h-9 w-full rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-white"
                />
              </div>

              <div>
                <label htmlFor="qr-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  ขนาดส่งออก (px)
                </label>
                <select
                  id="qr-size"
                  value={size}
                  onChange={(e) => setSize(Number(e.target.value))}
                  className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value={256}>256 × 256</option>
                  <option value={320}>320 × 320</option>
                  <option value={512}>512 × 512</option>
                  <option value={1024}>1024 × 1024</option>
                </select>
              </div>

              <div>
                <label htmlFor="qr-ec" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Error Level
                </label>
                <select
                  id="qr-ec"
                  value={effectiveEcLevel}
                  disabled={Boolean(logoFile)}
                  onChange={(e) => setEcLevel(e.target.value as ErrorCorrection)}
                  className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs text-slate-900 dark:text-white disabled:opacity-70"
                >
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30%)</option>
                </select>
              </div>
            </div>

            {/* Center Logo Upload & Controls */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/40 p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    โลโก้กลาง QR Code (ร้านค้า / แบรนด์)
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    รองรับ PNG, JPG, WEBP และ SVG — ปรับระดับ Error Correction เป็น H (30%) อัตโนมัติ
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    id="qr-logo-upload"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,.png,.jpg,.jpeg,.webp,.svg"
                    onChange={(e) => handleLogoFileSelected(e.target.files?.[0])}
                    className="sr-only"
                  />
                  <label
                    htmlFor="qr-logo-upload"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600/30 bg-teal-50 dark:bg-teal-950/40 px-3 py-1.5 text-xs font-medium text-teal-800 dark:text-teal-300 hover:bg-teal-100 dark:hover:bg-teal-950/70 cursor-pointer transition-colors"
                  >
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{logoFile ? 'เปลี่ยนโลโก้' : 'อัปโหลดโลโก้'}</span>
                  </label>
                  {logoFile && (
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition-colors"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ลบโลโก้</span>
                    </button>
                  )}
                </div>
              </div>

              {logoError && <ErrorBox message={logoError} />}

              {logoFile && (
                <div className="space-y-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-teal-50/70 dark:bg-teal-950/30 px-3 py-2 text-xs text-teal-800 dark:text-teal-300">
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ระบบล็อก Error Correction ระดับ H (30%) อัตโนมัติเพื่อให้สแกนติดง่ายเมื่อวางโลโก้ตรงกลาง
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        <label htmlFor="qr-logo-size">ขนาดโลโก้กลาง QR</label>
                        <span className="font-mono-code tabular-nums">{logoSizePct}%</span>
                      </div>
                      <input
                        id="qr-logo-size"
                        type="range"
                        min={10}
                        max={35}
                        step={1}
                        value={logoSizePct}
                        onChange={(e) => setLogoSizePct(Number(e.target.value))}
                        className="w-full accent-teal-600"
                      />
                      {logoSizePct > 25 && (
                        <p className="mt-1 flex items-start gap-1 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>ขนาดเกิน 25% อาจทำให้แอปธนาคารบางรุ่นสแกนไม่ติด แนะนำ 18–25%</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        <label htmlFor="qr-logo-pad">ระยะขอบรอบโลโก้ (Padding)</label>
                        <span className="font-mono-code tabular-nums">{logoPadding} px</span>
                      </div>
                      <input
                        id="qr-logo-pad"
                        type="range"
                        min={0}
                        max={18}
                        step={1}
                        value={logoPadding}
                        onChange={(e) => setLogoPadding(Number(e.target.value))}
                        className="w-full accent-teal-600"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        รูปร่างกรอบโลโก้
                      </span>
                      <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-1">
                        {(
                          [
                            { id: 'circle', label: 'วงกลม' },
                            { id: 'rounded', label: 'ขอบมน' },
                            { id: 'square', label: 'เหลี่ยม' },
                          ] as const
                        ).map((sh) => (
                          <button
                            key={sh.id}
                            type="button"
                            onClick={() => setLogoShape(sh.id)}
                            className={`rounded-md py-1 text-[11px] font-medium transition-colors ${
                              logoShape === sh.id
                                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {sh.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 h-9">
                      <input
                        id="qr-logo-show-bg"
                        type="checkbox"
                        checked={logoShowBg}
                        onChange={(e) => setLogoShowBg(e.target.checked)}
                        className="h-4 w-4 rounded accent-teal-600"
                      />
                      <label htmlFor="qr-logo-show-bg" className="text-xs font-medium text-slate-700 dark:text-slate-300">
                        มีพื้นหลังกรอบโลโก้
                      </label>
                    </div>

                    <div>
                      <label htmlFor="qr-logo-bg-color" className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                        สีพื้นหลังกรอบ
                      </label>
                      <input
                        id="qr-logo-bg-color"
                        type="color"
                        disabled={!logoShowBg}
                        value={logoBgColor}
                        onChange={(e) => setLogoBgColor(e.target.value)}
                        className="h-9 w-full rounded cursor-pointer border border-slate-300 dark:border-slate-700 bg-white disabled:opacity-40"
                      />
                    </div>
                  </div>

                  {/* Solid Background Removal for Logo */}
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="qr-logo-strip-bg" className="flex items-center gap-2 text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer">
                        <input
                          id="qr-logo-strip-bg"
                          type="checkbox"
                          checked={removeLogoSolidBg}
                          onChange={(e) => setRemoveLogoSolidBg(e.target.checked)}
                          className="h-4 w-4 rounded accent-teal-600"
                        />
                        <span>ลบพื้นหลังสีทึบของโลโก้อัตโนมัติ (ทำให้พื้นโลโก้โปร่งใส)</span>
                      </label>
                    </div>
                    {removeLogoSolidBg && (
                      <div>
                        <div className="flex items-center justify-between text-[11px] text-slate-600 dark:text-slate-400 mb-1">
                          <label htmlFor="qr-logo-bg-tol">ความไวในการดูดสีขอบ (Tolerance)</label>
                          <span className="font-mono-code tabular-nums">{removeBgTolerance}%</span>
                        </div>
                        <input
                          id="qr-logo-bg-tol"
                          type="range"
                          min={5}
                          max={60}
                          step={1}
                          value={removeBgTolerance}
                          onChange={(e) => setRemoveBgTolerance(Number(e.target.value))}
                          className="w-full accent-teal-600"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <ErrorBox message={payloadOutcome.error || renderError} />

            {payloadOutcome.payload && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {mode === 'promptpay' ? 'EMVCo PromptPay Payload' : 'ข้อความใน QR Code'}
                  </span>
                  <CopyButton text={payloadOutcome.payload} size="sm" />
                </div>
                <p className="text-xs font-mono-code break-all text-slate-700 dark:text-slate-300">
                  {payloadOutcome.payload}
                </p>
              </div>
            )}
          </div>

          {/* Right QR Preview */}
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5 gap-4">
            {mode === 'promptpay' && (
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                THAI QR PAYMENT · PROMPTPAY
              </p>
            )}

            {pngDataUrl ? (
              <img
                src={pngDataUrl}
                alt="ภาพ QR Code ที่สร้าง"
                className="h-60 w-60 rounded-lg border border-slate-200 dark:border-slate-700 bg-white object-contain"
              />
            ) : (
              <div className="flex h-60 w-60 items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 text-center p-4">
                กรอกข้อมูลด้านซ้ายเพื่อแสดง QR Code
              </div>
            )}

            {/* jsQR Scan Verification Status */}
            {scanCheck && (
              <div
                role="status"
                className={`w-full rounded-xl border px-3 py-2 text-xs leading-relaxed flex items-start gap-2 ${
                  scanCheck.ok
                    ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                    : 'border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                }`}
              >
                {scanCheck.ok ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span>{scanCheck.message}</span>
              </div>
            )}

            <div className="flex flex-wrap justify-center gap-2 w-full">
              <DownloadButton
                dataUrl={pngDataUrl || null}
                filename={mode === 'promptpay' ? 'promptpay-qr.png' : 'qrcode.png'}
                label="โหลด PNG"
                disabled={!pngDataUrl}
              />
              <DownloadButton
                onClick={handleDownloadSvg}
                filename={mode === 'promptpay' ? 'promptpay-qr.svg' : 'qrcode.svg'}
                label="โหลด SVG"
                variant="secondary"
                disabled={!svgMarkup}
              />
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
