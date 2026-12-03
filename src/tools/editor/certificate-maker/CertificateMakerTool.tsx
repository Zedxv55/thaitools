import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';

export default function CertificateMakerTool() {
  const tool = getToolBySlug('certificate-maker')!;
  const [orgName, setOrgName] = useState('สถาบันพัฒนาทักษะดิจิทัลไทย');
  const [certTitle, setCertTitle] = useState('เกียรติบัตรฉบับนี้ให้ไว้เพื่อแสดงว่า');
  const [recipient, setRecipient] = useState('นางสาวกมลชนก ใจดี');
  const [reason, setReason] = useState('ได้ผ่านการอบรมหลักสูตรการวิเคราะห์ข้อมูลและ AI สำหรับธุรกิจอย่างสมบูรณ์');
  const [dateLabel, setDateLabel] = useState('ให้ไว้ ณ วันที่ 3 ธันวาคม พ.ศ. 2569');
  const [signerName, setSignerName] = useState('ดร.สมชาย วัฒนากูล');
  const [signerRole, setSignerRole] = useState('ผู้อำนวยการโครงการ');
  const [themeColor, setThemeColor] = useState('#0f766e');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1400;
    const h = 990;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, w, h);

    // Outer & inner ornamental borders
    ctx.strokeStyle = themeColor;
    ctx.lineWidth = 14;
    ctx.strokeRect(36, 36, w - 72, h - 72);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.strokeRect(58, 58, w - 116, h - 116);

    ctx.textAlign = 'center';
    ctx.fillStyle = themeColor;
    ctx.font = '700 32px "Noto Sans Thai", sans-serif';
    ctx.fillText(orgName, w / 2, 165);

    ctx.fillStyle = '#475569';
    ctx.font = '500 28px "Noto Sans Thai", sans-serif';
    ctx.fillText(certTitle, w / 2, 260);

    ctx.fillStyle = '#0f172a';
    ctx.font = '800 58px "Noto Sans Thai", sans-serif';
    ctx.fillText(recipient, w / 2, 375);

    // Underline under recipient
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, 415);
    ctx.lineTo(w * 0.75, 415);
    ctx.stroke();

    ctx.fillStyle = '#334155';
    ctx.font = '400 28px "Noto Sans Thai", sans-serif';
    ctx.fillText(reason, w / 2, 495, w - 260);

    ctx.fillStyle = '#475569';
    ctx.font = '500 24px "Noto Sans Thai", sans-serif';
    ctx.fillText(dateLabel, w / 2, 590);

    // Seal
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(w * 0.22, 770, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 20px "Noto Sans Thai", sans-serif';
    ctx.fillText('VERIFIED', w * 0.22, 777);

    // Signature block
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(w * 0.62, 775);
    ctx.lineTo(w * 0.86, 775);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '700 26px "Noto Sans Thai", sans-serif';
    ctx.fillText(signerName, w * 0.74, 815);
    ctx.fillStyle = '#64748b';
    ctx.font = '400 22px "Noto Sans Thai", sans-serif';
    ctx.fillText(signerRole, w * 0.74, 852);

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [orgName, certTitle, recipient, reason, dateLabel, signerName, signerRole, themeColor]);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">ชื่อหน่วยงาน/องค์กร</label>
            <input type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">ข้อความนำเกียรติบัตร</label>
            <input type="text" value={certTitle} onChange={(e) => setCertTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">ชื่อ-สกุล ผู้ได้รับเกียรติบัตร</label>
            <input type="text" value={recipient} onChange={(e) => setRecipient(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-semibold text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">รายละเอียดผลงาน/หลักสูตร</label>
            <textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">วันที่ออกเอกสาร</label>
            <input type="text" value={dateLabel} onChange={(e) => setDateLabel(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">ผู้ลงนาม</label>
              <input type="text" value={signerName} onChange={(e) => setSignerName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">ตำแหน่ง</label>
              <input type="text" value={signerRole} onChange={(e) => setSignerRole(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">สีกรอบหลัก</label>
            <input type="color" value={themeColor} onChange={(e) => setThemeColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
          </div>

          {outputBlob && (
            <DownloadButton
              blob={outputBlob}
              filename="thaitools-certificate.png"
              label="ดาวน์โหลดเกียรติบัตรความละเอียดสูง (.PNG)"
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
