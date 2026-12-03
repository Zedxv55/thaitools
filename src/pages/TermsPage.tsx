import { SeoHead } from '../components/seo/SeoHead';
import { SITE_CONFIG } from '../config/site';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <SeoHead
        title={`เงื่อนไขการใช้งาน – ${SITE_CONFIG.brandName}`}
        description="ข้อกำหนดและเงื่อนไขการใช้งานเครื่องมือออนไลน์ฟรีบนเว็บไซต์ ThaiTools"
        path="/terms"
      />

      <header className="space-y-2 border-b border-slate-200 dark:border-slate-800 pb-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
          เงื่อนไขการใช้งาน (Terms of Use)
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          ปรับปรุงล่าสุด: 2 ธันวาคม 2569
        </p>
      </header>

      <article className="space-y-6 text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-300">
        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">1. การยอมรับเงื่อนไข</h2>
          <p>
            การเข้าใช้งานเว็บไซต์และเครื่องมือต่าง ๆ ของ {SITE_CONFIG.brandName} ถือว่าคุณได้อ่าน เข้าใจ
            และตกลงปฏิบัติตามเงื่อนไขการใช้งานฉบับนี้ทุกประการ เว็บไซต์เปิดให้บริการฟรีทั้งสำหรับการใช้งานส่วนบุคคลและการใช้งานเชิงพาณิชย์ทั่วไป
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">2. ขอบเขตความรับผิดชอบและผลลัพธ์การคำนวณ</h2>
          <p>
            แม้ว่าเราจะพัฒนาและทดสอบสูตรคำนวณต่าง ๆ (เช่น ภาษี VAT 7%, ตารางผ่อนสินเชื่อ, ค่า BMI/BMR/TDEE, คำอ่านตัวเลขไทย และ QR PromptPay)
            ให้มีความแม่นยำสูงสุดตามมาตรฐาน แต่ผลลัพธ์จากเครื่องมือมีวัตถุประสงค์เพื่อช่วยอำนวยความสะดวกเบื้องต้นเท่านั้น
            ผู้ใช้งานควรตรวจสอบความถูกต้องอีกครั้งก่อนนำไปใช้ในการทำธุรกรรมทางการเงิน การยื่นภาษี สัญญาทางกฎหมาย หรือการวินิจฉัยทางการแพทย์
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">3. สิทธิ์ในไฟล์และข้อมูลของผู้ใช้</h2>
          <p>
            ไฟล์รูปภาพ เอกสาร PDF และข้อความทั้งหมดที่คุณนำมาประมวลผลยังคงเป็นกรรมสิทธิ์ของคุณ 100%
            เนื่องจากทุกขั้นตอนทำงานภายในเบราว์เซอร์ของคุณเอง ทางเว็บไซต์ไม่ได้จัดเก็บหรือเข้าถึงไฟล์ใด ๆ ของคุณ
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">4. การเปลี่ยนแปลงบริการ</h2>
          <p>
            เราขอสงวนสิทธิ์ในการปรับปรุง เพิ่มเติม หรือปรับแก้คุณสมบัติของเครื่องมือและเงื่อนไขการใช้งานได้ตามความเหมาะสมโดยไม่จำเป็นต้องแจ้งให้ทราบล่วงหน้า
          </p>
        </section>
      </article>
    </div>
  );
}
