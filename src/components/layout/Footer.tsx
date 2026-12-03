import { Link } from 'react-router-dom';
import { CATEGORIES } from '../../data/categories';
import { SITE_CONFIG } from '../../config/site';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Thai<span className="text-teal-600 dark:text-teal-400">Tools</span>
            </Link>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400 max-w-sm">
              ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ทำงานบนเบราว์เซอร์ 100% ไม่มีการอัปโหลดไฟล์หรือเก็บข้อมูลส่วนตัวของคุณ
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">หมวดหมู่เครื่องมือ</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/category/${cat.id}`}
                    className="text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">ข้อมูลเว็บไซต์และนโยบาย</h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  to="/about"
                  className="text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  เกี่ยวกับเรา (About)
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  นโยบายความเป็นส่วนตัว (Privacy Policy)
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  เงื่อนไขการใช้งาน (Terms of Use)
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors"
                >
                  ติดต่อเรา (Contact)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-200 dark:border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>© {year} {SITE_CONFIG.brandName}. ประมวลผลบนเบราว์เซอร์ 100% ฟรีสำหรับทุกคน</p>
          <p>ติดต่อ: {SITE_CONFIG.contactEmail}</p>
        </div>
      </div>
    </footer>
  );
}
