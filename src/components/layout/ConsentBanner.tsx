import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getConsentStatus, saveConsentStatus } from '../../utils/storage';
import { loadAdSenseScriptOnce } from '../../config/ads';

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const status = getConsentStatus();
    if (status === 'unset') {
      setVisible(true);
    } else if (status === 'accepted') {
      loadAdSenseScriptOnce();
    }
  }, []);

  if (!visible) return null;

  const handleAccept = () => {
    saveConsentStatus('accepted');
    loadAdSenseScriptOnce();
    setVisible(false);
    window.dispatchEvent(new CustomEvent('thaitools:consent-change', { detail: 'accepted' }));
  };

  const handleReject = () => {
    saveConsentStatus('rejected');
    setVisible(false);
    window.dispatchEvent(new CustomEvent('thaitools:consent-change', { detail: 'rejected' }));
  };

  return (
    <div
      role="dialog"
      aria-label="การตั้งค่าคุกกี้และความเป็นส่วนตัว"
      className="fixed bottom-3 left-3 right-3 sm:left-5 sm:right-auto sm:bottom-5 z-50 sm:max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 sm:p-4 shadow-xl"
    >
      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        การคุ้มครองข้อมูลส่วนบุคคลและคุกกี้ (PDPA)
      </p>
      <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
        ไฟล์และข้อมูลในเครื่องมือทั้งหมดประมวลผลในเบราว์เซอร์ของคุณเท่านั้น เว็บไซต์ใช้ LocalStorage สำหรับบันทึกธีมและรายการโปรด รวมถึงคุกกี้โฆษณา Google AdSense เมื่อคุณยินยอม อ่านเพิ่มเติมใน{' '}
        <Link to="/privacy" className="font-medium text-teal-600 dark:text-teal-400 underline">
          นโยบายความเป็นส่วนตัว
        </Link>
      </p>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={handleReject}
          className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
        >
          ปฏิเสธคุกกี้ที่ไม่จำเป็น
        </button>
        <button
          type="button"
          onClick={handleAccept}
          className="rounded-lg bg-teal-600 hover:bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white transition-colors whitespace-nowrap"
        >
          ยอมรับทั้งหมด
        </button>
      </div>
    </div>
  );
}
