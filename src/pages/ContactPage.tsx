import { useState } from 'react';
import { Mail, Send } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { CopyButton, ErrorBox } from '../components/shared';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('เสนอแนะเครื่องมือใหม่');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preparedMailto, setPreparedMailto] = useState<string | null>(null);

  const handlePrepareEmail = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim() || !message.trim()) {
      setError('กรุณากรอกชื่อและรายละเอียดข้อความก่อนดำเนินการ');
      return;
    }
    const body = `ผู้ติดต่อ: ${name.trim()}\nหัวข้อ: ${subject}\n\nรายละเอียด:\n${message.trim()}`;
    const mailto = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
      `[ThaiTools] ${subject}`,
    )}&body=${encodeURIComponent(body)}`;
    setPreparedMailto(mailto);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SeoHead
        title={`ติดต่อเรา – ${SITE_CONFIG.brandName}`}
        description="ติดต่อทีมผู้พัฒนา ThaiTools เพื่อแจ้งปัญหาการใช้งาน เสนอแนะเครื่องมือใหม่ หรือสอบถามเรื่องลิขสิทธิ์และโฆษณา"
        path="/contact"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          ติดต่อเรา (Contact Us)
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
          พบข้อผิดพลาดในการคำนวณ อยากให้เพิ่มเครื่องมือใหม่ หรือติดต่อเรื่องธุรกิจ สามารถส่งข้อความหาเราได้ทางอีเมลด้านล่าง
        </p>
      </header>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal-600/10 text-teal-700 dark:text-teal-400">
            <Mail className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">อีเมลติดต่อโดยตรง</p>
            <p className="text-sm sm:text-base font-semibold font-mono-code text-slate-900 dark:text-white">
              {SITE_CONFIG.contactEmail}
            </p>
          </div>
        </div>
        <CopyButton text={SITE_CONFIG.contactEmail} label="คัดลอกอีเมล" />
      </div>

      <form
        onSubmit={handlePrepareEmail}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">เตรียมข้อความส่งอีเมล</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              ชื่อของคุณ
            </label>
            <input
              id="contact-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="เช่น สมชาย"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              หัวข้อเรื่อง
            </label>
            <select
              id="contact-subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="เสนอแนะเครื่องมือใหม่">เสนอแนะเครื่องมือใหม่</option>
              <option value="แจ้งบั๊ก / ปัญหาการใช้งาน">แจ้งบั๊ก / ปัญหาการใช้งาน</option>
              <option value="สอบถามเรื่องความเป็นส่วนตัว (PDPA)">สอบถามเรื่องความเป็นส่วนตัว (PDPA)</option>
              <option value="ติดต่อโฆษณา / ความร่วมมือ">ติดต่อโฆษณา / ความร่วมมือ</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            รายละเอียด
          </label>
          <textarea
            id="contact-message"
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="พิมพ์ข้อความหรือรายละเอียดเครื่องมือที่ต้องการ..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <ErrorBox message={error} />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>สร้างลิงก์ส่งอีเมล</span>
          </button>

          {preparedMailto && (
            <a
              href={preparedMailto}
              className="inline-flex items-center gap-2 rounded-lg border border-teal-600 px-4 py-2.5 text-sm font-medium text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30"
            >
              เปิดแอปอีเมลเพื่อส่งทันที
            </a>
          )}
        </div>
      </form>
    </div>
  );
}
