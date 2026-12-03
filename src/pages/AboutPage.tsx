import { Link } from 'react-router-dom';
import { Cpu, Lock, Zap } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';
import { TOOL_COUNT } from '../data/stats';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SeoHead
        title={`เกี่ยวกับเรา – ${SITE_CONFIG.brandName}`}
        description={`รู้จัก ThaiTools ศูนย์รวม ${TOOL_COUNT} เครื่องมือออนไลน์ฟรีภาษาไทยที่ออกแบบมาให้ประมวลผลในเบราว์เซอร์ 100% รวดเร็ว ปลอดภัย และเป็นมิตรกับมือถือ`}
        path="/about"
      />

      <header className="space-y-3 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          เกี่ยวกับ {SITE_CONFIG.brandName} ({SITE_CONFIG.brandNameTh})
        </h1>
        <p className="text-base leading-relaxed text-slate-600 dark:text-slate-300">
          ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย {TOOL_COUNT.toLocaleString('th-TH')} รายการ (และกำลังขยายต่อเนื่อง)
          เพื่อช่วยให้คนไทยทำงานเอกสาร จัดการรูปภาพ และคำนวณเรื่องการเงิน-สุขภาพได้สะดวกรวดเร็วโดยไม่ต้องกังวลเรื่องความเป็นส่วนตัว
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <Lock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">ปลอดภัย ไม่ส่งไฟล์ออก</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            เอกสาร PDF รูปภาพ และข้อมูลสำคัญของคุณถูกประมวลผลภายในเครื่องของคุณเอง 100% ไม่ผ่านเซิร์ฟเวอร์ใด ๆ
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <Zap className="h-5 w-5 text-teal-600 dark:text-teal-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">รวดเร็ว ไม่ต้องสมัครสมาชิก</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            เปิดเว็บแล้วใช้งานได้ทันที ไม่มีลายน้ำ ไม่มีจำกัดจำนวนไฟล์ต่อวัน และรองรับทั้งคอมพิวเตอร์และมือถือ
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-2">
          <Cpu className="h-5 w-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">ออกแบบเพื่อบริบทคนไทย</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            รองรับคำอ่านเงินบาทไทย (BAHTTEXT), มาตราวัด ไร่-งาน-ตารางวา, QR พร้อมเพย์, VAT 7% และตัดคำไทยแม่นยำ
          </p>
        </div>
      </div>

      <section className="space-y-3 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">พันธกิจของเรา</h2>
        <p>
          ในยุคที่เครื่องมือออนไลน์จำนวนมากบังคับให้ผู้ใช้อัปโหลดเอกสารส่วนตัวขึ้นเซิร์ฟเวอร์ต่างประเทศหรือจำกัดการใช้งานหลัง Paywall
          เราตั้งใจสร้างทางเลือกที่โปร่งใส รวดเร็ว และเปิดให้ทุกคนใช้งานฟรีตลอดไป โดยสนับสนุนค่าใช้จ่ายเซิร์ฟเวอร์และโดเมนผ่านโฆษณาที่ไม่รบกวนการใช้งาน
        </p>
        <p>
          หากคุณต้องการเสนอเครื่องมือใหม่ ๆ ที่อยากให้เพิ่มเข้ามาในระบบ สามารถส่งข้อเสนอแนะถึงเราได้ที่หน้า{' '}
          <Link to="/contact" className="font-medium text-teal-600 dark:text-teal-400 underline">
            ติดต่อเรา
          </Link>
        </p>
      </section>
    </div>
  );
}
