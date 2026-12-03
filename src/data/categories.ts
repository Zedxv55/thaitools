export const CATEGORIES = [
  {
    id: 'image',
    name: 'รูปภาพ',
    nameEn: 'Image Tools',
    description: 'แปลงนามสกุล บีบอัดไฟล์ ย่อขนาด ครอป รูปติดบัตร ลายเซ็น และตกแต่งภาพในเบราว์เซอร์',
    icon: 'Image',
    accentClass: 'text-teal-700 dark:text-teal-400',
  },
  {
    id: 'pdf',
    name: 'เอกสาร PDF',
    nameEn: 'PDF Tools',
    description: 'รวมไฟล์ แยกหน้า ลบ/สลับหน้า ใส่เลขหน้า ลายน้ำ คาดสำเนาถูกต้อง และแปลง PDF',
    icon: 'FileText',
    accentClass: 'text-rose-700 dark:text-rose-400',
  },
  {
    id: 'text',
    name: 'ข้อความและภาษาไทย',
    nameEn: 'Text & Thai Language',
    description: 'นับคำไทย ตัดคำ แก้พิมพ์ผิดภาษา แปลงเลขไทย อ่านบาทไทย Markdown และบรรณานุกรม',
    icon: 'Type',
    accentClass: 'text-amber-700 dark:text-amber-400',
  },
  {
    id: 'finance',
    name: 'การเงิน ภาษี เงินเดือน',
    nameEn: 'Finance, Tax & Salary',
    description: 'คำนวณเงินเดือนสุทธิ ประกันสังคม ภาษีบุคคลธรรมดา หัก ณ ที่จ่าย OT ค่าชดเชย ผ่อนรถ และลงทุน',
    icon: 'Wallet',
    accentClass: 'text-emerald-700 dark:text-emerald-400',
  },
  {
    id: 'life',
    name: 'ชีวิตประจำวัน วันเวลา สุขภาพ',
    nameEn: 'Daily Life, Date & Health',
    description: 'คำนวณอายุ พ.ศ./ค.ศ. วันทำงาน BTU แอร์ ค่าไฟ ค่าน้ำมัน ปูกระเบื้อง สุขภาพ และอายุครรภ์',
    icon: 'CalendarClock',
    accentClass: 'text-cyan-700 dark:text-cyan-400',
  },
  {
    id: 'calculator',
    name: 'คำนวณและแปลงหน่วย',
    nameEn: 'Calculators & Converters',
    description: 'คำนวณ VAT 7% เงินกู้/ตารางผ่อน ค่า BMI/BMR/TDEE และแปลงหน่วยวัดไทย-สากล',
    icon: 'Calculator',
    accentClass: 'text-sky-700 dark:text-sky-400',
  },
  {
    id: 'dev',
    name: 'นักพัฒนา & SEO',
    nameEn: 'Developer & SEO Tools',
    description: 'สี CSS Gradient JWT Hash UUID Unix Timestamp Regex YAML SQL Cron Meta Tags และ Schema',
    icon: 'Code2',
    accentClass: 'text-indigo-700 dark:text-indigo-400',
  },
  {
    id: 'education',
    name: 'นักเรียน คณิตศาสตร์ สุ่ม',
    nameEn: 'Education, Math & Random',
    description: 'คำนวณเกรด GPAX สถิติ ห.ร.ม./ค.ร.น. เลขฐาน วงล้อสุ่ม จับฉลาก Flashcards และตรวจบัตรประชาชน',
    icon: 'GraduationCap',
    accentClass: 'text-orange-700 dark:text-orange-400',
  },
  {
    id: 'general',
    name: 'ทั่วไปและคิวอาร์โค้ด',
    nameEn: 'General & Utilities',
    description: 'สร้างและอ่าน QR Code พร้อมเพย์ Wi-Fi vCard บาร์โค้ด รหัสผ่าน JSON และ Base64/URL',
    icon: 'QrCode',
    accentClass: 'text-teal-700 dark:text-teal-400',
  },
] as const;

export type CategoryMeta = (typeof CATEGORIES)[number];
export type CategoryId = CategoryMeta['id'];

export function getCategoryById(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
