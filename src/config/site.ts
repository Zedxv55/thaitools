import { TOOL_COUNT } from '../data/stats';

export const SITE_CONFIG = {
  brandName: 'ThaiTools',
  brandNameTh: 'ไทยทูลส์',
  tagline: 'ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ประมวลผลในเบราว์เซอร์ 100%',
  defaultDescription: `ศูนย์รวมเครื่องมือออนไลน์ฟรีสำหรับคนไทย ${TOOL_COUNT} เครื่องมือ จัดการภาพ PDF ข้อความ การเงิน ภาษี สุขภาพ นักพัฒนา และการศึกษา ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล`,
  siteUrl: (import.meta.env.VITE_SITE_URL || 'https://thaitools.example.com').replace(/\/+$/, ''),
  contactEmail: 'zeetosit@gmail.com',
  locale: 'th_TH',
} as const;
