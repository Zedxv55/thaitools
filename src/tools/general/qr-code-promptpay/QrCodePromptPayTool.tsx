import { useEffect, useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import {
  CopyButton,
  DownloadButton,
  ErrorBox,
  ToolLayout,
  triggerBlobDownload,
} from '../../../components/shared';
import { generatePromptPayPayload } from '../../../utils/promptpay';

type QrMode = 'promptpay' | 'text';
type ErrorCorrection = 'L' | 'M' | 'Q' | 'H';

export default function QrCodePromptPayTool() {
  const tool = getToolBySlug('qr-code-promptpay')!;
  const [mode, setMode] = useState<QrMode>('promptpay');
  const [ppTarget, setPpTarget] = useState<string>('0812345678');
  const [ppAmount, setPpAmount] = useState<string>('150');
  const [textInput, setTextInput] = useState<string>('https://thaitools.example.com');

  const [size, setSize] = useState<number>(320);
  const [fgColor, setFgColor] = useState<string>('#0F172A');
  const [bgColor, setBgColor] = useState<string>('#FFFFFF');
  const [ecLevel, setEcLevel] = useState<ErrorCorrection>('M');

  const [pngDataUrl, setPngDataUrl] = useState<string>('');
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [renderError, setRenderError] = useState<string | null>(null);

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

  useEffect(() => {
    let cancelled = false;
    const renderQr = async () => {
      if (!payloadOutcome.payload) {
        setPngDataUrl('');
        setSvgMarkup('');
        return;
      }
      try {
        const QRCode = await import('qrcode');
        const opts = {
          width: size,
          margin: 2,
          errorCorrectionLevel: ecLevel,
          color: {
            dark: fgColor,
            light: bgColor,
          },
        };
        const [png, svg] = await Promise.all([
          QRCode.toDataURL(payloadOutcome.payload, opts),
          QRCode.toString(payloadOutcome.payload, { ...opts, type: 'svg' }),
        ]);
        if (!cancelled) {
          setPngDataUrl(png);
          setSvgMarkup(svg);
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
  }, [payloadOutcome.payload, size, fgColor, bgColor, ecLevel]);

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

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
          {/* Left Form */}
          <div className="space-y-4">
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
                  ขนาด (px)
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
                  value={ecLevel}
                  onChange={(e) => setEcLevel(e.target.value as ErrorCorrection)}
                  className="w-full h-9 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-xs text-slate-900 dark:text-white"
                >
                  <option value="L">L (7%)</option>
                  <option value="M">M (15%)</option>
                  <option value="Q">Q (25%)</option>
                  <option value="H">H (30%)</option>
                </select>
              </div>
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
                className="h-56 w-56 rounded-lg border border-slate-200 dark:border-slate-700 bg-white object-contain"
              />
            ) : (
              <div className="flex h-56 w-56 items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-400 text-center p-4">
                กรอกข้อมูลด้านซ้ายเพื่อแสดง QR Code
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
