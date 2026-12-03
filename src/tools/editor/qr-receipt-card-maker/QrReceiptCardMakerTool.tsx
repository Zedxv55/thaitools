import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { generatePromptPayPayload } from '../../../utils/promptpay';
import { downloadBlob } from '../../../utils/fileUtils';

interface ReceiptItem {
  name: string;
  qty: number;
  unitPrice: number;
}

export default function QrReceiptCardMakerTool() {
  const tool = getToolBySlug('qr-receipt-card-maker')!;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [shopName, setShopName] = useState('ร้านกาแฟอารีย์');
  const [promptPayId, setPromptPayId] = useState('0812345678');
  const [items, setItems] = useState<ReceiptItem[]>([
    { name: 'อเมริกาโน่เย็น', qty: 2, unitPrice: 65 },
    { name: 'ครัวซองต์เนยสด', qty: 1, unitPrice: 85 },
  ]);
  const [error, setError] = useState('');

  const totalAmount = useMemo(
    () => items.reduce((s, it) => s + Math.max(0, it.qty) * Math.max(0, it.unitPrice), 0),
    [items],
  );

  useEffect(() => {
    let active = true;
    async function drawCard() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      try {
        setError('');
        const { payload } = generatePromptPayPayload({
          target: promptPayId,
          amount: totalAmount > 0 ? totalAmount : undefined,
        });
        const QRCode = (await import('qrcode')).default;
        const qrDataUrl = await QRCode.toDataURL(payload, { width: 260, margin: 1 });
        if (!active) return;

        const qrImg = new Image();
        qrImg.onload = () => {
          if (!active) return;
          const height = Math.max(660, 440 + items.length * 36);
          canvas.width = 560;
          canvas.height = height;

          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Top teal header bar
          ctx.fillStyle = '#0f766e';
          ctx.fillRect(0, 0, canvas.width, 92);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 26px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(shopName || 'ใบสรุปยอดชำระเงิน', canvas.width / 2, 46);
          ctx.font = '15px sans-serif';
          ctx.fillText('สแกนจ่าย PromptPay (EMVCo)', canvas.width / 2, 74);

          // Items list
          ctx.textAlign = 'left';
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 16px sans-serif';
          ctx.fillText('รายการสินค้า', 36, 132);
          ctx.textAlign = 'right';
          ctx.fillText('รวม (฿)', canvas.width - 36, 132);

          ctx.strokeStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.moveTo(36, 144);
          ctx.lineTo(canvas.width - 36, 144);
          ctx.stroke();

          let y = 174;
          ctx.font = '16px sans-serif';
          for (const it of items) {
            const lineTotal = it.qty * it.unitPrice;
            ctx.textAlign = 'left';
            ctx.fillStyle = '#334155';
            ctx.fillText(`${it.name} x${it.qty}`, 36, y);
            ctx.textAlign = 'right';
            ctx.fillText(lineTotal.toLocaleString('th-TH', { minimumFractionDigits: 2 }), canvas.width - 36, y);
            y += 34;
          }

          ctx.strokeStyle = '#94a3b8';
          ctx.beginPath();
          ctx.moveTo(36, y);
          ctx.lineTo(canvas.width - 36, y);
          ctx.stroke();

          y += 38;
          ctx.textAlign = 'left';
          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 22px sans-serif';
          ctx.fillText('ยอดชำระสุทธิ', 36, y);
          ctx.textAlign = 'right';
          ctx.fillStyle = '#0f766e';
          ctx.fillText(`${totalAmount.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท`, canvas.width - 36, y);

          // QR Box
          const qrX = (canvas.width - 240) / 2;
          const qrY = y + 28;
          ctx.drawImage(qrImg, qrX, qrY, 240, 240);

          ctx.textAlign = 'center';
          ctx.fillStyle = '#64748b';
          ctx.font = '14px sans-serif';
          ctx.fillText(`PromptPay: ${promptPayId}`, canvas.width / 2, qrY + 265);
        };
        qrImg.src = qrDataUrl;
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างใบเสร็จ QR ได้');
      }
    }
    void drawCard();
    return () => {
      active = false;
    };
  }, [shopName, promptPayId, items, totalAmount]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'promptpay-receipt-card.png');
    }, 'image/png');
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="rc-shop" className="block text-sm font-medium mb-1">ชื่อร้านค้า / ผู้รับเงิน</label>
              <input
                id="rc-shop"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="rc-pp" className="block text-sm font-medium mb-1">เบอร์พร้อมเพย์ / บัตร ปชช.</label>
              <input
                id="rc-pp"
                type="text"
                value={promptPayId}
                onChange={(e) => setPromptPayId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono-code"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">รายการบิล</span>
              <button
                type="button"
                onClick={() => setItems((prev) => [...prev, { name: 'รายการใหม่', qty: 1, unitPrice: 50 }])}
                className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                เพิ่มรายการ
              </button>
            </div>
            {items.map((it, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  aria-label={`ชื่อรายการ ${idx + 1}`}
                  value={it.name}
                  onChange={(e) =>
                    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)))
                  }
                  className="col-span-6 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="number"
                  min={1}
                  aria-label={`จำนวน ${it.name}`}
                  value={it.qty}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) => (i === idx ? { ...x, qty: Math.max(1, Number(e.target.value) || 1) } : x)),
                    )
                  }
                  className="col-span-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-sm text-center"
                />
                <input
                  type="number"
                  min={0}
                  aria-label={`ราคาต่อหน่วย ${it.name}`}
                  value={it.unitPrice}
                  onChange={(e) =>
                    setItems((prev) =>
                      prev.map((x, i) =>
                        i === idx ? { ...x, unitPrice: Math.max(0, Number(e.target.value) || 0) } : x,
                      ),
                    )
                  }
                  className="col-span-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1.5 text-sm text-right"
                />
                <button
                  type="button"
                  aria-label={`ลบ ${it.name}`}
                  disabled={items.length <= 1}
                  onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  className="col-span-1 flex justify-center text-slate-400 hover:text-rose-600 disabled:opacity-40"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
          <ErrorBox message={error} />
        </div>

        <ResultBox
          title={`ตัวอย่างการ์ดสรุปยอด PromptPay (รวม ${totalAmount.toLocaleString('th-TH')} บาท)`}
          actions={
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-700"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              ดาวน์โหลด PNG
            </button>
          }
        >
          <div className="flex justify-center overflow-x-auto py-2">
            <canvas ref={canvasRef} className="max-w-full rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm" />
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
