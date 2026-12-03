import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SeoHead
        title="นโยบายความเป็นส่วนตัว (Privacy Policy)"
        description="นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูลส่วนบุคคล (PDPA) ของ ThaiTools ประมวลผลในเบราว์เซอร์ 100% ไม่เก็บไฟล์หรือข้อมูลของคุณ"
        path="/privacy"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          นโยบายความเป็นส่วนตัว (Privacy Policy)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          ปรับปรุงล่าสุด: 2 ธันวาคม 2569 · สอดคล้องกับ พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล (PDPA)
        </p>
      </header>

      <article className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            1. การประมวลผลข้อมูลภายในเครื่อง 100% (No Server Upload)
          </h2>
          <p>
            {SITE_CONFIG.brandName} ออกแบบให้เครื่องมือทุกตัวทำงานภายในเบราว์เซอร์ของผู้ใช้งานโดยตรง (Client-Side Processing)
            ไฟล์รูปภาพ เอกสาร PDF ข้อความ ตัวเลขทางการเงิน หรือรหัสผ่านที่คุณนำเข้ามาใช้งาน
            <strong>จะไม่ถูกอัปโหลด ส่งต่อ หรือเก็บบันทึกไว้บนเซิร์ฟเวอร์ของเราหรือบุคคลที่สามใด ๆ</strong>
            เมื่อคุณปิดแท็บเบราว์เซอร์ ข้อมูลชั่วคราวทั้งหมดในหน่วยความจำจะถูกลบทันที
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            2. การใช้ LocalStorage บนเบราว์เซอร์ของคุณ
          </h2>
          <p>เพื่อความสะดวกในการใช้งาน เว็บไซต์จะบันทึกค่าตั้งค่าต่อไปนี้ไว้ใน LocalStorage ของเบราว์เซอร์คุณเท่านั้น:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              <strong>thaitools_theme</strong>: จดจำการเลือกโหมดสว่าง/โหมดมืด (Light/Dark Mode)
            </li>
            <li>
              <strong>thaitools_favorites</strong>: จดจำรายการเครื่องมือโปรดที่คุณปักหมุดไว้
            </li>
            <li>
              <strong>thaitools_recents</strong>: จดจำประวัติเครื่องมือที่ใช้งานล่าสุด 8 รายการ
            </li>
            <li>
              <strong>thaitools_consent</strong>: จดจำสถานะการยินยอมหรือปฏิเสธคุกกี้โฆษณาของคุณ
            </li>
            <li>
              <strong>thaitools_voice_consent</strong>: จดจำการรับทราบคำชี้แจงก่อนใช้งานการค้นหาด้วยเสียง
            </li>
          </ul>
          <p className="mt-2">
            สำหรับฟีเจอร์ <strong>ค้นหาด้วยเสียง (Voice Search)</strong> บนปุ่ม Assistant Orb จะทำงานเฉพาะเมื่อคุณกดอนุญาตและเปิดไมโครโฟนด้วยตนเอง โดยใช้ Web Speech API ของเบราว์เซอร์ (เบราว์เซอร์บางรุ่นอาจส่งเสียงไปประมวลผลที่บริการแปลงเสียงของค่ายเบราว์เซอร์นั้น ๆ แต่ ThaiTools ไม่มีการบันทึกหรือเก็บไฟล์เสียงไว้ใด ๆ)
          </p>
          <p>คุณสามารถลบข้อมูล LocalStorage เหล่านี้ได้ตลอดเวลาผ่านการตั้งค่าล้างข้อมูลเว็บไซต์ของเบราว์เซอร์</p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            3. คุกกี้และการแสดงโฆษณา Google AdSense
          </h2>
          <p>
            เว็บไซต์นี้อาจแสดงโฆษณาผ่านบริการ Google AdSense เพื่อสนับสนุนค่าใช้จ่ายในการดูแลระบบและพัฒนาเครื่องมือฟรีอย่างต่อเนื่อง
            โดยสคริปต์โฆษณาจะถูกโหลดก็ต่อเมื่อคุณกด <strong>"ยอมรับทั้งหมด"</strong> ในแถบแจ้งเตือนคุกกี้เท่านั้น
            Google และพันธมิตรอาจใช้คุกกี้ (เช่น DART Cookie) เพื่อแสดงโฆษณาที่เหมาะสมกับความสนใจของคุณโดยอ้างอิงจากการเข้าชมเว็บไซต์ต่าง ๆ
          </p>
          <p>
            หากคุณเลือก "ปฏิเสธคุกกี้ที่ไม่จำเป็น" ระบบจะไม่โหลดสคริปต์คุกกี้โฆษณาของ Google AdSense นอกจากนี้คุณยังสามารถจัดการหรือปิดการปรับแต่งโฆษณาได้ที่หน้า{' '}
            <span className="font-mono-code text-xs">adssettings.google.com</span>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            4. สิทธิ์ของเจ้าของข้อมูลส่วนบุคคลตามกฎหมาย PDPA
          </h2>
          <p>
            แม้ว่าเว็บไซต์ของเราจะไม่มีระบบสมัครสมาชิกและไม่จัดเก็บข้อมูลส่วนบุคคลไว้บนฐานข้อมูลเซิร์ฟเวอร์
            แต่คุณมีสิทธิ์เต็มที่ในการขอรับทราบ แก้ไข ระงับ หรือถอนความยินยอมเกี่ยวกับคุกกี้และข้อมูลการใช้งานได้ทุกเมื่อ
            โดยสามารถล้างคุกกี้ในเบราว์เซอร์หรือติดต่อผู้ดูแลเว็บไซต์ได้โดยตรง
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">5. ช่องทางการติดต่อผู้ดูแลเว็บไซต์</h2>
          <p>
            หากมีคำถาม ข้อเสนอแนะ หรือข้อกังวลเกี่ยวกับความเป็นส่วนตัว สามารถติดต่อได้ที่อีเมล{' '}
            <a
              href={`mailto:${SITE_CONFIG.contactEmail}`}
              className="font-medium text-teal-600 dark:text-teal-400 underline"
            >
              {SITE_CONFIG.contactEmail}
            </a>{' '}
            หรือดูรายละเอียดเพิ่มเติมในหน้า{' '}
            <Link to="/contact" className="font-medium text-teal-600 dark:text-teal-400 underline">
              ติดต่อเรา
            </Link>
          </p>
        </section>
      </article>
    </div>
  );
}
