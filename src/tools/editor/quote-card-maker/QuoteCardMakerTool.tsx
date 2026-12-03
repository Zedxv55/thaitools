import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { wrapCanvasLines } from '../../../utils/editorStudioUtils';

export default function QuoteCardMakerTool() {
  const tool = getToolBySlug('quote-card-maker')!;
  const [quote, setQuote] = useState('ความสม่ำเสมอเพียงวันละ 1% คือพลังทบต้นที่ยิ่งใหญ่ที่สุดของการพัฒนาตัวเอง');
  const [author, setAuthor] = useState('— ThaiTools Daily Notes');
  const [bgA, setBgA] = useState('#0f766e');
  const [bgB, setBgB] = useState('#1d4ed8');
  const [cardAspect, setCardAspect] = useState<'1:1' | '4:5'>('1:1');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1080;
    const h = cardAspect === '1:1' ? 1080 : 1350;
    canvas.width = w;
    canvas.height = h;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, bgA);
    grad.addColorStop(1, bgB);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Glass card panel
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(88, 120, w - 176, h - 240, 36);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.font = '800 110px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('“', 140, 250);

    const fontSize = 52;
    ctx.font = `700 ${fontSize}px "Noto Sans Thai", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    const lines = wrapCanvasLines(quote, 24);
    const lineH = fontSize * 1.42;
    const startY = h / 2 - (lines.length * lineH) / 2;
    lines.forEach((line, idx) => {
      ctx.fillText(line, w / 2, startY + idx * lineH);
    });

    if (author.trim()) {
      ctx.font = '600 32px "Noto Sans Thai", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillText(author.trim(), w / 2, startY + lines.length * lineH + 54);
    }

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [quote, author, bgA, bgB, cardAspect]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          <div>
            <label htmlFor="quote-body" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ข้อความคำคม / ข้อคิด
            </label>
            <textarea
              id="quote-body"
              rows={4}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label htmlFor="quote-author" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ชื่อเจ้าของคำคม / เพจ
            </label>
            <input
              id="quote-author"
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCardAspect('1:1')}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${cardAspect === '1:1' ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200' : 'border-slate-200 dark:border-slate-700'}`}
            >
              สี่เหลี่ยม 1:1 (IG/FB)
            </button>
            <button
              type="button"
              onClick={() => setCardAspect('4:5')}
              className={`rounded-lg border px-3 py-2 text-xs font-medium ${cardAspect === '4:5' ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200' : 'border-slate-200 dark:border-slate-700'}`}
            >
              แนวตั้ง 4:5 (Feed สูง)
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีไล่ระดับบน</label>
              <input type="color" value={bgA} onChange={(e) => setBgA(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
            <div>
              <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีไล่ระดับล่าง</label>
              <input type="color" value={bgB} onChange={(e) => setBgB(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
            </div>
          </div>

          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename="thaitools-quote-card.png"
              label="ดาวน์โหลดการ์ดคำคม (.PNG)"
              className="w-full justify-center"
            />
          )}
        </div>

        <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <canvas ref={canvasRef} className="max-w-full max-h-[520px] w-auto h-auto rounded-lg shadow border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    </ToolLayout>
  );
}
