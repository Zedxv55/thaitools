import { useEffect, useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { buildChatLink } from '../../../utils/seoWebUtils';

export default function ChatLinkGeneratorTool() {
  const tool = getToolBySlug('chat-link-generator')!;
  const [channel, setChannel] = useState<'line-oa' | 'line-id' | 'whatsapp' | 'email'>('line-oa');
  const [identifier, setIdentifier] = useState('@thaitools');
  const [message, setMessage] = useState('สวัสดีครับ สอบถามข้อมูลเพิ่มเติมครับ');
  const [subject, setSubject] = useState('ติดต่อสอบถาม');
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const { link, error } = useMemo(() => {
    try {
      return { link: buildChatLink({ channel, identifier, message, subject }), error: null };
    } catch (err) {
      return { link: '', error: err instanceof Error ? err.message : 'ข้อมูลไม่ถูกต้อง' };
    }
  }, [channel, identifier, message, subject]);

  useEffect(() => {
    let active = true;
    if (!link) {
      setQrDataUrl(null);
      return;
    }
    void (async () => {
      const QRCode = (await import('qrcode')).default;
      const url = await QRCode.toDataURL(link, { width: 320, margin: 2 });
      if (active) setQrDataUrl(url);
    })();
    return () => {
      active = false;
    };
  }, [link]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'line-oa', label: 'LINE Official (@ID)' },
            { id: 'line-id', label: 'LINE ส่วนตัว (ID)' },
            { id: 'whatsapp', label: 'WhatsApp (เบอร์ไทย/สากล)' },
            { id: 'email', label: 'Email (mailto:)' },
          ].map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                const next = c.id as typeof channel;
                setChannel(next);
                if (next === 'line-oa') setIdentifier('@myshop');
                else if (next === 'line-id') setIdentifier('mylineid');
                else if (next === 'whatsapp') setIdentifier('0812345678');
                else setIdentifier('zeetosit@gmail.com');
              }}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                channel === c.id
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="chat-id" className="block text-sm font-medium mb-1">
              {channel === 'line-oa'
                ? 'LINE OA ID (มี @ นำหน้า)'
                : channel === 'line-id'
                  ? 'LINE ID'
                  : channel === 'whatsapp'
                    ? 'เบอร์โทรศัพท์ (เช่น 0812345678)'
                    : 'อีเมลผู้รับ'}
            </label>
            <input
              id="chat-id"
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          {channel === 'email' && (
            <div>
              <label htmlFor="chat-subject" className="block text-sm font-medium mb-1">
                หัวข้ออีเมล (Subject)
              </label>
              <input
                id="chat-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          )}

          {channel !== 'line-id' && (
            <div className={channel === 'email' ? 'sm:col-span-2' : ''}>
              <label htmlFor="chat-msg" className="block text-sm font-medium mb-1">
                ข้อความทักทายอัตโนมัติ (ไม่บังคับ)
              </label>
              <input
                id="chat-msg"
                type="text"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <ErrorBox message={error} />

        {link && (
          <div className="grid grid-cols-1 md:grid-cols-[1fr_240px] gap-5 items-start">
            <ResultBox title="ลิงก์แชตด่วนพร้อมใช้งาน" value={link} mono />
            {qrDataUrl && (
              <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <img src={qrDataUrl} alt="QR Code สำหรับแชต" className="h-44 w-44 rounded-lg" />
                <DownloadButton dataUrl={qrDataUrl} filename={`chat-qr-${channel}.png`} label="โหลด QR PNG" className="w-full" />
              </div>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
