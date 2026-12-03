export const SITE_CONFIG = {
  brandName: 'ThaiTools',
  brandNameTh: 'ไทยทูลส์',
  tagline: 'ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ประมวลผลในเบราว์เซอร์ 100%',
  defaultDescription:
    'ศูนย์รวมเครื่องมือออนไลน์ฟรีสำหรับคนไทย แปลงภาพ บีบอัดภาพ จัดการ PDF คำนวณ VAT เงินกู้ BMI/TDEE แปลงตัวเลขเป็นคำอ่านไทย และ QR PromptPay ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล',
  siteUrl: (import.meta.env.VITE_SITE_URL || 'https://thaitools.example.com').replace(/\/+$/, ''),
  contactEmail: 'contact@thaitools.example.com',
  locale: 'th_TH',
} as const;
