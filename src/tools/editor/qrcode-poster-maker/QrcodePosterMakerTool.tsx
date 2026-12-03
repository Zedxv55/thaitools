import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { generatePromptPayPayload } from '../../../utils/promptpay';

export default function QrcodePosterMakerTool() {
  const tool = getToolBySlug('qrcode-poster-maker')!;
  const [shopName, setShopName] = useState('ร้านกาแฟบ้านสวน');
  const [accountName, setAccountName] = useState('นายสมชาย ใจดี');
  const [promptPayId, setPromptPayId] = useState('0812345678');
  const [themeColor, setThemeColor] = useState('#0f766e');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let active = true;
    const render = async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const QRCode = (await import('qrcode')).default;
      const w = 900;
      const h = 1280;
      canvas.width = w;
      canvas.height = h;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = themeColor;
      ctx.fillRect(0, 0, w, 240);

      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = '800 50px "Noto Sans Thai", sans-serif';
      ctx.fillText(shopName || 'ชื่อร้านค้าของคุณ', w / 2, 118, w - 80);
      ctx.font = '500 28px "Noto Sans Thai", sans-serif';
      ctx.fillText('สแกนจ่ายพร้อมเพย์ (PromptPay)', w / 2, 182);

      let qrPayload = `https://promptpay.io/${promptPayId.replace(/\D/g, '')}`;
      try {
        qrPayload = generatePromptPayPayload({ target: promptPayId }).payload;
      } catch {
        // Fallback if user is halfway typing ID
      }

      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, qrPayload, {
        width: 560,
        margin: 2,
        errorCorrectionLevel: 'M',
      });

      if (!active) return;

      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(140, 300, 620, 620, 28);
      ctx.stroke();

      ctx.drawImage(qrCanvas, 170, 330, 560, 560);

      ctx.fillStyle = '#0f172a';
      ctx.font = '700 36px "Noto Sans Thai", sans-serif';
      ctx.fillText(accountName || 'ชื่อบัญชีผู้รับเงิน', w / 2, 1005, w - 100);

      ctx.fillStyle = '#475569';
      ctx.font = '600 28px monospace';
      ctx.fillText(`PromptPay ID: ${promptPayId}`, w / 2, 1068);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '400 22px "Noto Sans Thai", sans-serif';
      ctx.fillText('รองรับทุกแอปธนาคารในประเทศไทย (Thai QR Payment)', w / 2, 1160);

      canvas.toBlob((blob) => {
        if (active && blob) setOutputBlob(blob);
      }, 'image/png');
    };
    void render();
    return () => {
      active = false;
    };
  }, [shopName, accountName, promptPayId, themeColor]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อร้านค้า</label>
            <input type="text" value={shopName} onChange={(e) => setShopName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อบัญชีรับโอน</label>
            <input type="text" value={accountName} onChange={(e) => setAccountName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เบอร์พร้อมเพย์ / เลขบัตรประชาชน / e-Wallet</label>
            <input type="text" value={promptPayId} onChange={(e) => setPromptPayId(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีหัวป้ายร้าน</label>
            <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
          </div>
          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename="thaitools-qr-poster-a4.png"
              label="ดาวน์โหลดป้ายตั้งโต๊ะ QR (.PNG)"
              className="w-full justify-center"
            />
          )}
        </div>
        <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-center">
          <canvas ref={canvasRef} className="max-w-full max-h-[540px] w-auto h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    </ToolLayout>
  );
}
