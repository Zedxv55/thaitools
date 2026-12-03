import { useEffect, useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ResultBox, ToolLayout } from '../../../components/shared';
import { buildWifiQrPayload } from '../../../utils/seoWebUtils';

export default function QrWifiGeneratorTool() {
  const tool = getToolBySlug('qr-wifi-generator')!;
  const [ssid, setSsid] = useState('Cafe_Free_WiFi');
  const [password, setPassword] = useState('coffee2026');
  const [encryption, setEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const payload = useMemo(
    () => buildWifiQrPayload({ ssid, password, encryption, hidden }),
    [ssid, password, encryption, hidden],
  );

  useEffect(() => {
    let active = true;
    if (!ssid.trim()) {
      setQrDataUrl(null);
      return;
    }
    void (async () => {
      const QRCode = (await import('qrcode')).default;
      const url = await QRCode.toDataURL(payload, { width: 360, margin: 2 });
      if (active) setQrDataUrl(url);
    })();
    return () => {
      active = false;
    };
  }, [payload, ssid]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="wifi-ssid" className="block text-sm font-medium mb-1">
              ชื่อเครือข่าย WiFi (SSID) *
            </label>
            <input
              id="wifi-ssid"
              type="text"
              value={ssid}
              onChange={(e) => setSsid(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label htmlFor="wifi-enc" className="block text-sm font-medium mb-1">
              ระบบความปลอดภัย (Encryption)
            </label>
            <select
              id="wifi-enc"
              value={encryption}
              onChange={(e) => setEncryption(e.target.value as 'WPA' | 'WEP' | 'nopass')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="WPA">WPA / WPA2 / WPA3 (มาตรฐานปัจจุบัน)</option>
              <option value="WEP">WEP (รุ่นเก่า)</option>
              <option value="nopass">ไม่มีรหัสผ่าน (Open Network)</option>
            </select>
          </div>

          {encryption !== 'nopass' && (
            <div>
              <label htmlFor="wifi-pass" className="block text-sm font-medium mb-1">
                รหัสผ่าน WiFi
              </label>
              <input
                id="wifi-pass"
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          )}

          <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer self-end pb-2">
            <input type="checkbox" checked={hidden} onChange={(e) => setHidden(e.target.checked)} className="accent-teal-600" />
            <span>เครือข่ายซ่อนชื่อ (Hidden SSID)</span>
          </label>
        </div>

        {qrDataUrl && (
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-5 items-start">
            <div className="flex flex-col items-center gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <img src={qrDataUrl} alt={`WiFi QR Code สำหรับ ${ssid}`} className="h-52 w-52 rounded-lg" />
              <p className="text-xs font-medium text-slate-600 dark:text-slate-300 text-center">WiFi: {ssid}</p>
              <DownloadButton dataUrl={qrDataUrl} filename={`wifi-${ssid || 'qr'}.png`} label="ดาวน์โหลด QR PNG" className="w-full" />
            </div>
            <ResultBox title="ข้อความ Payload มาตรฐาน WiFi QR" value={payload} mono />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
