import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';

export default function PriceTagLabelMakerTool() {
  const tool = getToolBySlug('price-tag-label-maker')!;
  const [productName, setProductName] = useState('กาแฟคั่วกลาง ดอยช้าง 250g');
  const [skuCode, setSkuCode] = useState('SKU-TH-2569');
  const [regularPrice, setRegularPrice] = useState('290');
  const [salePrice, setSalePrice] = useState('199');
  const [badge, setBadge] = useState('ลดพิเศษ 31%');
  const [tagColor, setTagColor] = useState('#dc2626');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 900;
    const h = 540;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = tagColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Top banner strip
    ctx.fillStyle = tagColor;
    ctx.fillRect(20, 20, w - 40, 104);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 44px "Noto Sans Thai", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge || 'ราคาพิเศษ', 56, 72);

    ctx.textAlign = 'right';
    ctx.font = '600 22px monospace';
    ctx.fillText(skuCode, w - 56, 72);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 42px "Noto Sans Thai", sans-serif';
    ctx.fillText(productName, 56, 210, w - 112);

    if (regularPrice.trim() && Number(regularPrice) > Number(salePrice || 0)) {
      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 34px "Noto Sans Thai", sans-serif';
      const oldTxt = `ปกติ ${Number(regularPrice).toLocaleString()} บาท`;
      ctx.fillText(oldTxt, 56, 310);
      const oldW = ctx.measureText(oldTxt).width;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(54, 310);
      ctx.lineTo(58 + oldW, 310);
      ctx.stroke();
    }

    ctx.fillStyle = tagColor;
    ctx.font = '900 112px "Noto Sans Thai", sans-serif';
    ctx.fillText(`฿${Number(salePrice || 0).toLocaleString()}`, 56, 425);

    ctx.fillStyle = '#64748b';
    ctx.font = '500 22px "Noto Sans Thai", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('ราคารวม VAT 7% แล้ว', w - 56, 455);

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [productName, skuCode, regularPrice, salePrice, badge, tagColor]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3.5">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">ชื่อสินค้า</label>
            <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">ป้ายโปรโมชัน</label>
              <input type="text" value={badge} onChange={(e) => setBadge(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">รหัสสินค้า SKU</label>
              <input type="text" value={skuCode} onChange={(e) => setSkuCode(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">ราคาปกติ (บาท)</label>
              <input type="number" value={regularPrice} onChange={(e) => setRegularPrice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">ราคาขาย (บาท)</label>
              <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-bold text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีธีมป้าย</label>
              <input type="color" value={tagColor} onChange={(e) => setTagColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
          </div>
          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename="thaitools-price-tag.png"
              label="ดาวน์โหลดป้ายราคาสินค้า (.PNG)"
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
