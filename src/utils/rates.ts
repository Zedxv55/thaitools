// ข้อมูล ณ ปี พ.ศ. 2569 (2026)
// อัตราและเพดานตามกฎหมายไทยที่ใช้สำหรับการประมาณการเบื้องต้น

export const THAI_STATUTORY_YEAR_BE = 2569;
export const THAI_STATUTORY_YEAR_AD = 2026;

export const SSO_RATES = {
  /** อัตราสมทบลูกจ้าง มาตรา 33 ปกติ */
  employeeRate: 0.05,
  /** เพดานค่าจ้างฐานคำนวณประกันสังคม ม.33 (ค่ามาตรฐาน 15,000 บาท; รองรับปรับเป็น 17,500 บาทในโปรแกรม) */
  defaultWageCap: 15_000,
  updatedWageCap2569: 17_500,
  minWageBase: 1_650,
} as const;

export const PERSONAL_TAX_ALLOWANCES = {
  /** ค่าใช้จ่ายเงินเดือน 40(1)-(2): 50% สูงสุด 100,000 บาท */
  expenseRate: 0.5,
  expenseMax: 100_000,
  /** ค่าลดหย่อนส่วนตัว */
  personalAllowance: 60_000,
  /** ค่าลดหย่อนคู่สมรส (ไม่มีเงินได้) */
  spouseAllowance: 60_000,
  /** ค่าลดหย่อนบุตรคนละ 30,000 บาท */
  childAllowance: 30_000,
  /** ค่าลดหย่อนบิดามารดาคนละ 30,000 บาท (สูงสุด 4 ท่าน) */
  parentAllowance: 30_000,
  /** ประกันชีวิตทั่วไป + สุขภาพตนเอง สูงสุดรวม 100,000 บาท */
  lifeInsuranceMax: 100_000,
  /** กองทุนรวม/บำนาญ (RMF + PVD + กบข. + ประกันบำนาญ) เพดานรวม 500,000 บาท */
  retirementFundMax: 500_000,
  /** กองทุน ThaiESG เพดาน 300,000 บาท (ไม่เกิน 30% ของเงินได้) */
  thaiEsgMax: 300_000,
  /** ดอกเบี้ยเงินกู้ยืมเพื่อที่อยู่อาศัย สูงสุด 100,000 บาท */
  homeLoanInterestMax: 100_000,
} as const;

export interface TaxBracket {
  min: number;
  max: number;
  rate: number;
}

/** อัตราภาษีเงินได้บุคคลธรรมดาแบบขั้นบันได (ภ.ง.ด.90 / 91) */
export const THAI_INCOME_TAX_BRACKETS: readonly TaxBracket[] = [
  { min: 0, max: 150_000, rate: 0 },
  { min: 150_000, max: 300_000, rate: 0.05 },
  { min: 300_000, max: 500_000, rate: 0.1 },
  { min: 500_000, max: 750_000, rate: 0.15 },
  { min: 750_000, max: 1_000_000, rate: 0.2 },
  { min: 1_000_000, max: 2_000_000, rate: 0.25 },
  { min: 2_000_000, max: 5_000_000, rate: 0.3 },
  { min: 5_000_000, max: Infinity, rate: 0.35 },
] as const;

export interface SeveranceTier {
  minDays: number;
  maxDaysExclusive: number;
  label: string;
  compensationDays: number;
}

/** อัตราค่าชดเชยกรณีเลิกจ้างตาม พ.ร.บ. คุ้มครองแรงงาน */
export const SEVERANCE_TIERS: readonly SeveranceTier[] = [
  { minDays: 0, maxDaysExclusive: 120, label: 'น้อยกว่า 120 วัน', compensationDays: 0 },
  { minDays: 120, maxDaysExclusive: 365, label: '120 วัน แต่ไม่ครบ 1 ปี', compensationDays: 30 },
  { minDays: 365, maxDaysExclusive: 365 * 3, label: '1 ปี แต่ไม่ครบ 3 ปี', compensationDays: 90 },
  { minDays: 365 * 3, maxDaysExclusive: 365 * 6, label: '3 ปี แต่ไม่ครบ 6 ปี', compensationDays: 180 },
  { minDays: 365 * 6, maxDaysExclusive: 365 * 10, label: '6 ปี แต่ไม่ครบ 10 ปี', compensationDays: 240 },
  { minDays: 365 * 10, maxDaysExclusive: 365 * 20, label: '10 ปี แต่ไม่ครบ 20 ปี', compensationDays: 300 },
  { minDays: 365 * 20, maxDaysExclusive: Infinity, label: '20 ปีขึ้นไป', compensationDays: 400 },
] as const;

export const OT_MULTIPLIERS = {
  normalWorkdayOt: 1.5,
  holidayWorkMonthly: 1,
  holidayWorkDaily: 2,
  holidayOt: 3,
} as const;

export const WITHHOLDING_TAX_PRESETS = [
  { rate: 1, label: '1% — ค่าขนส่ง / ประกันวินาศภัย' },
  { rate: 2, label: '2% — ค่าโฆษณา' },
  { rate: 3, label: '3% — ค่าบริการ / จ้างทำของ / วิชาชีพอิสระ' },
  { rate: 5, label: '5% — ค่าเช่าอสังหาริมทรัพย์ / รางวัลประกวด' },
  { rate: 10, label: '10% — เงินปันผล' },
  { rate: 15, label: '15% — ดอกเบี้ย / ค่าลิขสิทธิ์ (บางกรณี)' },
] as const;
