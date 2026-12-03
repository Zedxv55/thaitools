import { Link } from 'react-router-dom';
import { ArrowLeft, Search } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 py-20 text-center space-y-5">
      <SeoHead
        title="ไม่พบหน้าที่ต้องการ (404)"
        description="ขออภัย ไม่พบหน้าเว็บหรือเครื่องมือที่คุณกำลังค้นหา"
        path="/404"
        noindex
      />
      <p className="font-mono-code text-5xl font-bold text-teal-600 dark:text-teal-400">404</p>
      <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
        ไม่พบหน้าที่คุณต้องการ
      </h1>
      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
        ลิงก์ที่คุณเปิดอาจถูกย้าย หรือพิมพ์ URL ไม่ถูกต้อง คุณสามารถกลับไปหน้าแรกเพื่อค้นหาเครื่องมือที่ต้องการได้ทันที
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-colors"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>กลับสู่หน้าหลัก</span>
        </Link>
        <Link
          to="/category/image"
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>ดูหมวดรูปภาพ</span>
        </Link>
      </div>
    </div>
  );
}
