import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';

export default function OgSocialPreviewTool() {
  const tool = getToolBySlug('og-social-preview')!;
  const [title, setTitle] = useState('วิธีลดหย่อนภาษี 2569 ครบจบในหน้าเดียว | ThaiTools');
  const [description, setDescription] = useState(
    'สรุปรายการลดหย่อนภาษีเงินได้บุคคลธรรมดา ปี 2569 พร้อมเครื่องมือคำนวณฟรีในเบราว์เซอร์ ไม่เก็บข้อมูล',
  );
  const [url, setUrl] = useState('thaitools.example.com/tools/personal-income-tax-thai');
  const [imagePreviewUrl, setImagePreviewUrl] = useState('');

  const handleLocalImage = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const domain = url.replace(/^https?:\/\//i, '').split('/')[0] || 'example.com';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="og-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              หัวข้อแชร์ (og:title)
            </label>
            <input
              id="og-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="og-desc" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              คำอธิบายแชร์ (og:description)
            </label>
            <textarea
              id="og-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="og-url" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              URL ที่แสดงผล
            </label>
            <input
              id="og-url"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="og-local-file" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เลือกรูปปกจากเครื่องเพื่อจำลองขนาด 1200×630 (1.91:1)
            </label>
            <input
              id="og-local-file"
              type="file"
              accept="image/*"
              onChange={(e) => handleLocalImage(e.target.files?.[0])}
              className="w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:rounded-lg file:border-0 file:bg-teal-600 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Facebook / Open Graph Card */}
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ตัวอย่างบน Facebook</p>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-950">
              <div className="aspect-[1.91/1] w-full bg-gradient-to-br from-teal-600 to-sky-700 flex items-center justify-center text-white overflow-hidden">
                {imagePreviewUrl ? (
                  <img src={imagePreviewUrl} alt="ตัวอย่างภาพ Open Graph" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm font-medium px-4 text-center">พื้นที่ภาพปก Open Graph (1200 × 630 px)</span>
                )}
              </div>
              <div className="bg-slate-50 dark:bg-slate-900 p-3.5 space-y-1">
                <p className="text-[11px] uppercase text-slate-500 truncate">{domain}</p>
                <p className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">{title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">{description}</p>
              </div>
            </div>
          </div>

          {/* LINE & X Card */}
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ตัวอย่างการ์ดแชร์ใน LINE Chat</p>
              <div className="max-w-xs overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm">
                <div className="aspect-[1.91/1] w-full bg-gradient-to-r from-emerald-600 to-teal-700 flex items-center justify-center text-white overflow-hidden">
                  {imagePreviewUrl ? (
                    <img src={imagePreviewUrl} alt="ตัวอย่างภาพ LINE Preview" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-xs px-3 text-center">ภาพปก 1200 × 630 px</span>
                  )}
                </div>
                <div className="p-3 space-y-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2">{title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">{description}</p>
                  <p className="text-[10px] text-slate-400 truncate pt-1">{domain}</p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">ตัวอย่างบน X (Twitter Card)</p>
              <div className="rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-xs space-y-1">
                <p className="font-semibold text-slate-900 dark:text-white truncate">{title}</p>
                <p className="text-slate-500 line-clamp-2">{description}</p>
                <p className="text-[11px] text-slate-400">{domain}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
