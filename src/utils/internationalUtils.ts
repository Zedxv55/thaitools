import { parseIsoDate } from './lifeUtils';

export interface CityTimezoneDef {
  id: string;
  labelTh: string;
  offsetHours: number;
}

export const WORLD_MEETING_CITIES: readonly CityTimezoneDef[] = [
  { id: 'bkk', labelTh: 'กรุงเทพฯ (ICT UTC+7)', offsetHours: 7 },
  { id: 'tyo', labelTh: 'โตเกียว / โซล (JST/KST UTC+9)', offsetHours: 9 },
  { id: 'sin', labelTh: 'สิงคโปร์ / ฮ่องกง (UTC+8)', offsetHours: 8 },
  { id: 'lon', labelTh: 'ลอนดอน (GMT/UTC+0)', offsetHours: 0 },
  { id: 'ber', labelTh: 'เบอร์ลิน / ปารีส (CET UTC+1)', offsetHours: 1 },
  { id: 'dxb', labelTh: 'ดูไบ (GST UTC+4)', offsetHours: 4 },
  { id: 'nyc', labelTh: 'นิวยอร์ก (EST UTC-5)', offsetHours: -5 },
  { id: 'lax', labelTh: 'ลอสแอนเจลิส (PST UTC-8)', offsetHours: -8 },
  { id: 'syd', labelTh: 'ซิดนีย์ (AEDT UTC+11)', offsetHours: 11 },
] as const;

export function findMeetingOverlapSlots(
  cities: CityTimezoneDef[],
  workStartHour = 9,
  workEndHour = 18,
): Array<{
  utcHour: number;
  allInWorkHours: boolean;
  localTimes: Array<{ cityId: string; labelTh: string; localHour: number; inWork: boolean }>;
}> {
  const slots = [];
  for (let utcHour = 0; utcHour < 24; utcHour++) {
    const localTimes = cities.map((c) => {
      const localHour = ((utcHour + c.offsetHours) % 24 + 24) % 24;
      const inWork = localHour >= workStartHour && localHour <= workEndHour;
      return { cityId: c.id, labelTh: c.labelTh, localHour, inWork };
    });
    slots.push({
      utcHour,
      allInWorkHours: localTimes.every((t) => t.inWork),
      localTimes,
    });
  }
  return slots;
}

export const TRAVEL_PLUG_DATABASE = [
  { country: 'ไทย (Thailand)', iso: 'TH', plugs: 'Type A, B, C, F, O', voltage: '220–230V', freq: '50 Hz', needAdapterFromTh: false, needTransformerFromTh: false, note: 'ปลั๊กไทย 2 ขาแบน (Type A/C) ใช้ร่วมได้หลายหัวในประเทศ' },
  { country: 'ญี่ปุ่น (Japan)', iso: 'JP', plugs: 'Type A, B', voltage: '100V', freq: '50/60 Hz', needAdapterFromTh: false, needTransformerFromTh: false, note: 'หัวปลั๊ก 2 ขาแบนเสียบตรงได้ แต่มือถือ/โน้ตบุ๊กรองรับ 100–240V ส่วนไดร์เป่าผมไทย 220V ใช้ไม่ได้!' },
  { country: 'เกาหลีใต้ (South Korea)', iso: 'KR', plugs: 'Type C, F', voltage: '220V', freq: '60 Hz', needAdapterFromTh: false, needTransformerFromTh: false, note: '220V ขากลมคู่แบบไทยบางรุ่นเสียบได้ แต่หัวปลั๊กแบบแบน 2 ขา (Type A) ต้องใช้หัวแปลง Type C/F' },
  { country: 'สหราชอาณาจักร (UK)', iso: 'GB', plugs: 'Type G (3 ขาเหลี่ยม)', voltage: '230V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'จำเป็นต้องพก Universal Adapter แบบหัว 3 ขาเหลี่ยม Type G' },
  { country: 'กลุ่มประเทศยุโรป (EU / ฝรั่งเศส / เยอรมนี / อิตาลี)', iso: 'EU', plugs: 'Type C, E, F', voltage: '230V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'ใช้หัวปลั๊กขากลม 4.0–4.8 มม. (ควรพกหัวแปลง Type C/F ไปด้วย)' },
  { country: 'สหรัฐอเมริกา / แคนาดา (USA / Canada)', iso: 'US', plugs: 'Type A, B', voltage: '120V', freq: '60 Hz', needAdapterFromTh: false, needTransformerFromTh: false, note: 'ปลั๊ก 2 ขาแบนใช้ได้ แต่เครื่องใช้ไฟฟ้าแบบ 220V ล้วน (ไม่รองรับ 100–240V) ห้ามนำไปใช้' },
  { country: 'สิงคโปร์ / มาเลเซีย / ฮ่องกง', iso: 'SG', plugs: 'Type G', voltage: '230V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'ใช้หัวปลั๊ก 3 ขาเหลี่ยมแบบอังกฤษ (Type G)' },
  { country: 'จีน (China)', iso: 'CN', plugs: 'Type A, C, I', voltage: '220V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'ปลั๊กผนังส่วนใหญ่มีช่องเสียบ 2 ขาแบนร่วมกับช่อง 3 ขาเฉียง Type I' },
  { country: 'ออสเตรเลีย / นิวซีแลนด์ (AU / NZ)', iso: 'AU', plugs: 'Type I (3 ขาเฉียง)', voltage: '230V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'ต้องใช้หัวแปลงปลั๊ก Type I ขาเฉียงตัว V' },
  { country: 'ไต้หวัน (Taiwan)', iso: 'TW', plugs: 'Type A, B', voltage: '110V', freq: '60 Hz', needAdapterFromTh: false, needTransformerFromTh: false, note: 'หัวแบน Type A เสียบตรงได้เหมือนญี่ปุ่น แรงดัน 110V (เช็กฉลาก 100–240V ก่อนเสียบ)' },
  { country: 'สวิตเซอร์แลนด์ (Switzerland)', iso: 'CH', plugs: 'Type C, J (3 ขากลม)', voltage: '230V', freq: '50 Hz', needAdapterFromTh: true, needTransformerFromTh: false, note: 'ปลั๊กหัวใหญ่ Type F ของยุโรปอาจเข้าเต้ารับ Type J ของสวิสไม่ได้ ควรพกหัว Type C ขาเล็กหรือหัว Type J' },
] as const;

export function convertShoeSizesFromCm(cm: number): {
  cm: number;
  eu: number;
  usMen: number;
  usWomen: number;
  uk: number;
} {
  const safeCm = Math.max(18, Math.min(34, cm));
  const roundHalf = (v: number) => Math.round(v * 2) / 2;
  const usMen = roundHalf((safeCm - 18) * 1.18 + 0.5);
  const usWomen = roundHalf(usMen + 1.5);
  const uk = roundHalf(usMen - 0.5);
  const eu = Math.round(safeCm * 1.5 + 2.5);
  return { cm: safeCm, eu, usMen, usWomen, uk };
}

export const SHIRT_SIZE_CHART = [
  { size: 'XS', chestIn: '34–36', chestCm: '86–91', eu: '44', jp: 'S' },
  { size: 'S', chestIn: '36–38', chestCm: '91–97', eu: '46', jp: 'M' },
  { size: 'M', chestIn: '38–40', chestCm: '97–102', eu: '48–50', jp: 'L' },
  { size: 'L', chestIn: '40–42', chestCm: '102–107', eu: '52', jp: 'LL/XL' },
  { size: 'XL', chestIn: '42–44', chestCm: '107–112', eu: '54', jp: '3L' },
  { size: 'XXL', chestIn: '44–46', chestCm: '112–117', eu: '56', jp: '4L' },
] as const;

const NATO_MAP: Record<string, { word: string; thai: string }> = {
  A: { word: 'Alpha', thai: 'อัลฟา' },
  B: { word: 'Bravo', thai: 'บราโว' },
  C: { word: 'Charlie', thai: 'ชาร์ลี' },
  D: { word: 'Delta', thai: 'เดลตา' },
  E: { word: 'Echo', thai: 'เอคโค' },
  F: { word: 'Foxtrot', thai: 'ฟ็อกซ์ทรอต' },
  G: { word: 'Golf', thai: 'กอล์ฟ' },
  H: { word: 'Hotel', thai: 'โฮเทล' },
  I: { word: 'India', thai: 'อินเดีย' },
  J: { word: 'Juliett', thai: 'จูเลียต' },
  K: { word: 'Kilo', thai: 'กิโล' },
  L: { word: 'Lima', thai: 'ลิมา' },
  M: { word: 'Mike', thai: 'ไมก์' },
  N: { word: 'November', thai: 'โนเวมเบอร์' },
  O: { word: 'Oscar', thai: 'ออสการ์' },
  P: { word: 'Papa', thai: 'ปาปา' },
  Q: { word: 'Quebec', thai: 'ควิเบก' },
  R: { word: 'Romeo', thai: 'โรมิโอ' },
  S: { word: 'Sierra', thai: 'เซียร์รา' },
  T: { word: 'Tango', thai: 'แทงโก' },
  U: { word: 'Uniform', thai: 'ยูนิฟอร์ม' },
  V: { word: 'Victor', thai: 'วิกเตอร์' },
  W: { word: 'Whiskey', thai: 'วิสกี' },
  X: { word: 'X-ray', thai: 'เอกซเรย์' },
  Y: { word: 'Yankee', thai: 'แยงกี้' },
  Z: { word: 'Zulu', thai: 'ซูลู' },
  '0': { word: 'Zero', thai: 'ซีโร (ศูนย์)' },
  '1': { word: 'One', thai: 'วัน (หนึ่ง)' },
  '2': { word: 'Two', thai: 'ทู (สอง)' },
  '3': { word: 'Three', thai: 'ทรี (สาม)' },
  '4': { word: 'Four', thai: 'โฟร์ (สี่)' },
  '5': { word: 'Five', thai: 'ไฟฟ์ (ห้า)' },
  '6': { word: 'Six', thai: 'ซิกซ์ (หก)' },
  '7': { word: 'Seven', thai: 'เซเวน (เจ็ด)' },
  '8': { word: 'Eight', thai: 'เอต (แปด)' },
  '9': { word: 'Niner', thai: 'ไนเนอร์ (เก้า)' },
};

export function toNatoPhonetic(input: string): Array<{ char: string; word: string; thai: string }> {
  return input
    .toUpperCase()
    .split('')
    .map((ch) => {
      if (ch === ' ') return { char: '␣', word: '(เว้นวรรค)', thai: 'เว้นวรรค' };
      const entry = NATO_MAP[ch];
      return entry ? { char: ch, ...entry } : { char: ch, word: ch, thai: ch };
    });
}

export const COUNTRY_CODES_LIST = [
  { iso2: 'TH', iso3: 'THA', num: '764', dial: '+66', currency: 'THB (บาท)', nameTh: 'ไทย', nameEn: 'Thailand' },
  { iso2: 'JP', iso3: 'JPN', num: '392', dial: '+81', currency: 'JPY (เยน)', nameTh: 'ญี่ปุ่น', nameEn: 'Japan' },
  { iso2: 'KR', iso3: 'KOR', num: '410', dial: '+82', currency: 'KRW (วอน)', nameTh: 'เกาหลีใต้', nameEn: 'South Korea' },
  { iso2: 'SG', iso3: 'SGP', num: '702', dial: '+65', currency: 'SGD (ดอลลาร์สิงคโปร์)', nameTh: 'สิงคโปร์', nameEn: 'Singapore' },
  { iso2: 'TW', iso3: 'TWN', num: '158', dial: '+886', currency: 'TWD (ดอลลาร์ไต้หวัน)', nameTh: 'ไต้หวัน', nameEn: 'Taiwan' },
  { iso2: 'HK', iso3: 'HKG', num: '344', dial: '+852', currency: 'HKD (ดอลลาร์ฮ่องกง)', nameTh: 'ฮ่องกง', nameEn: 'Hong Kong' },
  { iso2: 'CN', iso3: 'CHN', num: '156', dial: '+86', currency: 'CNY (หยวน)', nameTh: 'จีน', nameEn: 'China' },
  { iso2: 'VN', iso3: 'VNM', num: '704', dial: '+84', currency: 'VND (ดอง)', nameTh: 'เวียดนาม', nameEn: 'Vietnam' },
  { iso2: 'MY', iso3: 'MYS', num: '458', dial: '+60', currency: 'MYR (ริงกิต)', nameTh: 'มาเลเซีย', nameEn: 'Malaysia' },
  { iso2: 'ID', iso3: 'IDN', num: '360', dial: '+62', currency: 'IDR (รูเปียห์)', nameTh: 'อินโดนีเซีย', nameEn: 'Indonesia' },
  { iso2: 'LA', iso3: 'LAO', num: '418', dial: '+856', currency: 'LAK (กีบ)', nameTh: 'ลาว', nameEn: 'Laos' },
  { iso2: 'US', iso3: 'USA', num: '840', dial: '+1', currency: 'USD (ดอลลาร์สหรัฐ)', nameTh: 'สหรัฐอเมริกา', nameEn: 'United States' },
  { iso2: 'GB', iso3: 'GBR', num: '826', dial: '+44', currency: 'GBP (ปอนด์สเตอร์ลิง)', nameTh: 'สหราชอาณาจักร', nameEn: 'United Kingdom' },
  { iso2: 'FR', iso3: 'FRA', num: '250', dial: '+33', currency: 'EUR (ยูโร)', nameTh: 'ฝรั่งเศส', nameEn: 'France' },
  { iso2: 'DE', iso3: 'DEU', num: '276', dial: '+49', currency: 'EUR (ยูโร)', nameTh: 'เยอรมนี', nameEn: 'Germany' },
  { iso2: 'CH', iso3: 'CHE', num: '756', dial: '+41', currency: 'CHF (ฟรังก์สวิส)', nameTh: 'สวิตเซอร์แลนด์', nameEn: 'Switzerland' },
  { iso2: 'AU', iso3: 'AUS', num: '036', dial: '+61', currency: 'AUD (ดอลลาร์ออสเตรเลีย)', nameTh: 'ออสเตรเลีย', nameEn: 'Australia' },
  { iso2: 'AE', iso3: 'ARE', num: '784', dial: '+971', currency: 'AED (เดอร์แฮม)', nameTh: 'สหรัฐอาหรับเอมิเรตส์', nameEn: 'UAE' },
] as const;

export function checkPassportValidity(
  expiryIso: string,
  returnDateIso: string,
  requiredMonths = 6,
): {
  isValid: boolean;
  daysRemainingAfterReturn: number;
  approxMonthsRemaining: number;
  requiredDeadlineIso: string;
  message: string;
} {
  const expiry = parseIsoDate(expiryIso);
  const ret = parseIsoDate(returnDateIso);
  const requiredDeadline = new Date(ret.getTime());
  const targetM = requiredDeadline.getUTCMonth() + requiredMonths;
  requiredDeadline.setUTCMonth(targetM);

  const daysRemainingAfterReturn = Math.floor((expiry.getTime() - ret.getTime()) / (24 * 60 * 60 * 1000));
  const approxMonthsRemaining = Math.round((daysRemainingAfterReturn / 30.4375) * 10) / 10;
  const isValid = expiry.getTime() >= requiredDeadline.getTime();
  const requiredDeadlineIso = `${requiredDeadline.getUTCFullYear()}-${String(requiredDeadline.getUTCMonth() + 1).padStart(2, '0')}-${String(requiredDeadline.getUTCDate()).padStart(2, '0')}`;

  const message =
    daysRemainingAfterReturn <= 0
      ? 'พาสปอร์ตหมดอายุแล้วหรือหมดอายุก่อนวันเดินทางกลับ! ไม่สามารถใช้เดินทางได้'
      : isValid
        ? `ผ่านเกณฑ์อายุพาสปอร์ตขั้นต่ำ ${requiredMonths} เดือน (เหลืออายุหลังวันกลับราว ${approxMonthsRemaining} เดือน)`
        : `ไม่ผ่านเกณฑ์ ${requiredMonths} เดือน! วันหมดอายุควรต้องไม่ก่อนวันที่ ${requiredDeadlineIso} แนะนำทำเล่มใหม่ล่วงหน้า`;

  return { isValid, daysRemainingAfterReturn, approxMonthsRemaining, requiredDeadlineIso, message };
}

export interface SchengenStay {
  entryIso: string;
  exitIso: string;
}

export function calculateSchengenDays(
  stays: SchengenStay[],
  checkDateIso: string,
): {
  windowStartIso: string;
  usedDays: number;
  remainingDays: number;
  isOverstay: boolean;
} {
  const checkDt = parseIsoDate(checkDateIso);
  const windowStartDt = new Date(checkDt.getTime() - 179 * 24 * 60 * 60 * 1000);
  const windowStartIso = `${windowStartDt.getUTCFullYear()}-${String(windowStartDt.getUTCMonth() + 1).padStart(2, '0')}-${String(windowStartDt.getUTCDate()).padStart(2, '0')}`;

  const daySet = new Set<number>();
  for (const stay of stays) {
    try {
      const s = parseIsoDate(stay.entryIso);
      const e = parseIsoDate(stay.exitIso);
      const from = Math.max(s.getTime(), windowStartDt.getTime());
      const to = Math.min(e.getTime(), checkDt.getTime());
      for (let t = from; t <= to; t += 24 * 60 * 60 * 1000) {
        daySet.add(t);
      }
    } catch {
      // ignore incomplete rows
    }
  }

  const usedDays = daySet.size;
  const remainingDays = Math.max(0, 90 - usedDays);
  return {
    windowStartIso,
    usedDays,
    remainingDays,
    isOverstay: usedDays > 90,
  };
}

export const COOKING_UNITS = [
  { id: 'ml', label: 'มิลลิลิตร (mL)', mlFactor: 1 },
  { id: 'tsp', label: 'ช้อนชา (Teaspoon, 5 mL)', mlFactor: 5 },
  { id: 'tbsp', label: 'ช้อนโต๊ะ (Tablespoon, 15 mL)', mlFactor: 15 },
  { id: 'floz', label: 'ออนซ์ของเหลว US (fl oz)', mlFactor: 29.5735 },
  { id: 'cup-us', label: 'ถ้วยตวงสากล US Cup (240 mL)', mlFactor: 240 },
  { id: 'cup-metric', label: 'ถ้วยตวงเมตริก (250 mL)', mlFactor: 250 },
] as const;

export function convertCookingVolume(
  amount: number,
  fromId: (typeof COOKING_UNITS)[number]['id'],
  toId: (typeof COOKING_UNITS)[number]['id'],
): number {
  const f = COOKING_UNITS.find((u) => u.id === fromId) ?? COOKING_UNITS[0];
  const t = COOKING_UNITS.find((u) => u.id === toId) ?? COOKING_UNITS[0];
  const ml = Math.max(0, amount) * f.mlFactor;
  return Math.round((ml / t.mlFactor) * 1000) / 1000;
}

export function formatE164PhoneNumber(rawPhone: string, dialCode: string): {
  e164: string;
  readable: string;
  telUri: string;
} {
  const digits = rawPhone.replace(/\D+/g, '');
  const cleanDial = dialCode.startsWith('+') ? dialCode : `+${dialCode}`;
  const dialDigits = cleanDial.replace(/\D+/g, '');
  let national = digits;
  if (dialDigits && national.startsWith(dialDigits) && national.length > dialDigits.length + 5) {
    national = national.slice(dialDigits.length);
  }
  national = national.replace(/^0+/, '');
  const e164 = `${cleanDial}${national}`;
  const readable = `${cleanDial} ${national.replace(/(\d{2,3})(\d{3})(\d{3,4})/, '$1-$2-$3')}`.trim();
  return { e164, readable, telUri: `tel:${e164}` };
}

export const PAPER_SIZES_LIST = [
  { name: 'A0', mm: '841 × 1189', inch: '33.1 × 46.8', px300: '9933 × 14043', use: 'โปสเตอร์ขนาดใหญ่ / แบบแปลน' },
  { name: 'A1', mm: '594 × 841', inch: '23.4 × 33.1', px300: '7016 × 9933', use: 'บอร์ดนิทรรศการ / โปสเตอร์' },
  { name: 'A2', mm: '420 × 594', inch: '16.5 × 23.4', px300: '4961 × 7016', use: 'ปฏิทินแขวน / ภาพโปสเตอร์' },
  { name: 'A3', mm: '297 × 420', inch: '11.7 × 16.5', px300: '3508 × 4961', use: 'เมนูอาหาร / ผังนำเสนอ' },
  { name: 'A4', mm: '210 × 297', inch: '8.27 × 11.69', px300: '2480 × 3508', use: 'เอกสารมาตรฐานออฟฟิศ / สัญญา' },
  { name: 'A5', mm: '148 × 210', inch: '5.83 × 8.27', px300: '1748 × 2480', use: 'สมุดโน้ต / ใบปลิว / การ์ดเชิญ' },
  { name: 'A6', mm: '105 × 148', inch: '4.13 × 5.83', px300: '1240 × 1748', use: 'โปสการ์ด / ใบปะหน้าพัสดุ' },
  { name: 'F4 (Folio ราชการไทย)', mm: '216 × 330', inch: '8.5 × 13.0', px300: '2550 × 3900', use: 'แฟ้มเอกสารราชการไทย' },
  { name: 'US Letter', mm: '216 × 279', inch: '8.5 × 11.0', px300: '2550 × 3300', use: 'มาตรฐานเอกสารอเมริกา-แคนาดา' },
  { name: 'US Legal', mm: '216 × 356', inch: '8.5 × 14.0', px300: '2550 × 4200', use: 'เอกสารกฎหมายอเมริกา' },
] as const;
