export type CategoryId = 'image' | 'pdf' | 'text' | 'calculator' | 'general';

export interface CategoryMeta {
  id: CategoryId;
  name: string;
  nameEn: string;
  description: string;
  icon: string;
  accentClass: string;
}

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: 'image',
    name: 'รูปภาพ',
    nameEn: 'Image Tools',
    description: 'แปลงนามสกุล บีบอัดไฟล์ ย่อขนาด ครอบตัด และหมุนภาพอย่างรวดเร็วบนเบราว์เซอร์',
    icon: 'Image',
    accentClass: 'text-teal-700 dark:text-teal-400',
  },
  {
    id: 'pdf',
    name: 'เอกสาร PDF',
    nameEn: 'PDF Tools',
    description: 'รวมไฟล์ แยกหน้า แปลงรูปภาพเป็น PDF และหมุนหน้าเอกสารโดยไม่อัปโหลดขึ้นเซิร์ฟเวอร์',
    icon: 'FileText',
    accentClass: 'text-rose-700 dark:text-rose-400',
  },
  {
    id: 'text',
    name: 'ข้อความและภาษาไทย',
    nameEn: 'Text & Thai Language',
    description: 'นับคำไทย เปรียบเทียบข้อความ ล้างรูปแบบข้อความ และแปลงตัวเลขเป็นคำอ่านบาทไทย',
    icon: 'Type',
    accentClass: 'text-amber-700 dark:text-amber-400',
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
    id: 'general',
    name: 'ทั่วไปและนักพัฒนา',
    nameEn: 'General & Developer',
    description: 'สร้าง QR Code พร้อมเพย์ รหัสผ่านปลอดภัย จัดรูปแบบ JSON และแปลง Base64/URL',
    icon: 'Code2',
    accentClass: 'text-emerald-700 dark:text-emerald-400',
  },
] as const;

export function getCategoryById(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
