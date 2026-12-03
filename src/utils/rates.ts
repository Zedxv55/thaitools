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

export const RATES_METADATA = {
  updatedAt: '2026-12-03',
  statutoryYearBE: THAI_STATUTORY_YEAR_BE,
  sources: {
    taxAndVat: 'กรมสรรพากร (ประมวลรัษฎากร ณ ปี พ.ศ. 2569)',
    laborAndSso: 'กรมสวัสดิการและคุ้มครองแรงงาน และสำนักงานประกันสังคม (ณ ปี พ.ศ. 2569)',
    civilInterest: 'พ.ร.ก. แก้ไขเพิ่มเติมประมวลกฎหมายแพ่งและพาณิชย์ พ.ศ. 2564 (มาตรา 7 และมาตรา 224)',
    holidays2026: 'ประกาศสำนักนายกรัฐมนตรี และธนาคารแห่งประเทศไทย ปฏิทินวันหยุดประจำปี พ.ศ. 2569 (2026)',
  },
  legalDisclaimer:
    'แบบฟอร์มและตัวเลขทั้งหมดจัดทำขึ้นเพื่อเป็นข้อมูลอ้างอิงเบื้องต้นเท่านั้น ไม่มีผลผูกพันแทนคำปรึกษาทางกฎหมาย ควรให้ทนายความหรือผู้เชี่ยวชาญตรวจสอบก่อนลงนาม',
  medicalDisclaimer:
    'ผลลัพธ์จากเครื่องคำนวณทางการแพทย์ใช้เพื่อการศึกษาและอ้างอิงเบื้องต้นสำหรับบุคลากรหรือประชาชนเท่านั้น ไม่ใช่การวินิจฉัยโรคหรือคำสั่งรักษา ควรปรึกษาแพทย์หรือเภสัชกรเสมอ',
} as const;

/** อัตราดอกเบี้ยตามประมวลกฎหมายแพ่งและพาณิชย์ (แก้ไขเพิ่มเติม พ.ศ. 2564) */
export const THAI_CIVIL_INTEREST_RATES = {
  /** ดอกเบี้ยกรณีไม่ได้กำหนดอัตรากันไว้ (ป.พ.พ. มาตรา 7) */
  statutoryDefaultRatePercent: 3.0,
  /** ดอกเบี้ยผิดนัดชำระหนี้ (3% + เพิ่ม 2% = 5% ต่อปี ตาม ป.พ.พ. มาตรา 224) */
  defaultInterestRatePercent: 5.0,
  /** เพดานดอกเบี้ยสัญญากู้ยืมเงินทั่วไป (ป.พ.พ. มาตรา 654 และ พ.ร.บ. ห้ามเรียกดอกเบี้ยเกินอัตรา 2560) */
  maxContractLoanRatePercent: 15.0,
} as const;

/** อัตราอากรแสตมป์เบื้องต้นตามบัญชีอัตราอากรแสตมป์ กรมสรรพากร */
export const THAI_STAMP_DUTY_RATES = [
  { id: 'hire-of-work', label: 'สัญญาจ้างทำของ / จ้างบริการ', unitBaht: 1000, stampPerUnit: 1, minStamp: 1 },
  { id: 'lease', label: 'สัญญาเช่าอสังหาริมทรัพย์ / ยานพาหนะ', unitBaht: 1000, stampPerUnit: 1, minStamp: 1 },
  { id: 'loan', label: 'สัญญากู้ยืมเงิน', unitBaht: 2000, stampPerUnit: 1, minStamp: 1, maxStamp: 10000 },
  { id: 'poa-single', label: 'หนังสือมอบอำนาจ (กระทำการครั้งเดียว)', flatStamp: 10 },
  { id: 'poa-multi', label: 'หนังสือมอบอำนาจ (กระทำการหลายครั้ง)', flatStamp: 30 },
] as const;

export interface ThaiPublicHoliday2026 {
  date: string; // YYYY-MM-DD
  nameTh: string;
  isSubstitute?: boolean;
}

/** วันหยุดราชการและวันหยุดสำคัญประเทศไทย ประจำปี พ.ศ. 2569 (2026) */
export const THAI_PUBLIC_HOLIDAYS_2026: readonly ThaiPublicHoliday2026[] = [
  { date: '2026-01-01', nameTh: 'วันขึ้นปีใหม่' },
  { date: '2026-01-02', nameTh: 'วันหยุดเพิ่มกรณีพิเศษ (ปีใหม่ 2569)', isSubstitute: true },
  { date: '2026-03-03', nameTh: 'วันมาฆบูชา' },
  { date: '2026-04-06', nameTh: 'วันจักรี' },
  { date: '2026-04-13', nameTh: 'วันสงกรานต์ (วันผู้สูงอายุแห่งชาติ)' },
  { date: '2026-04-14', nameTh: 'วันสงกรานต์ (วันครอบครัว)' },
  { date: '2026-04-15', nameTh: 'วันสงกรานต์ (วันเถลิงศก)' },
  { date: '2026-05-01', nameTh: 'วันแรงงานแห่งชาติ' },
  { date: '2026-05-04', nameTh: 'วันฉัตรมงคล' },
  { date: '2026-05-31', nameTh: 'วันวิสาขบูชา' },
  { date: '2026-06-01', nameTh: 'ชดเชยวันวิสาขบูชา', isSubstitute: true },
  { date: '2026-06-03', nameTh: 'วันเฉลิมพระชนมพรรษาสมเด็จพระนางเจ้าฯ พระบรมราชินี' },
  { date: '2026-07-28', nameTh: 'วันเฉลิมพระชนมพรรษาพระบาทสมเด็จพระเจ้าอยู่หัว' },
  { date: '2026-07-29', nameTh: 'วันอาสาฬหบูชา' },
  { date: '2026-07-30', nameTh: 'วันเข้าพรรษา' },
  { date: '2026-08-12', nameTh: 'วันเฉลิมพระชนมพรรษาพระบรมราชชนนีพันปีหลวง และวันแม่แห่งชาติ' },
  { date: '2026-10-13', nameTh: 'วันนวมินทรมหาราช' },
  { date: '2026-10-23', nameTh: 'วันปิยมหาราช' },
  { date: '2026-12-05', nameTh: 'วันชาติ และวันพ่อแห่งชาติ' },
  { date: '2026-12-07', nameTh: 'ชดเชยวันชาติ และวันพ่อแห่งชาติ', isSubstitute: true },
  { date: '2026-12-10', nameTh: 'วันรัฐธรรมนูญ' },
  { date: '2026-12-31', nameTh: 'วันสิ้นปี' },
] as const;

export const VAT_REFUND_THAILAND_RULES = {
  updatedAt: '2026-12-03',
  source: 'กรมสรรพากร (VAT Refund for Tourists ประเทศไทย)',
  minPurchasePerStorePerDayBaht: 2000,
  minTotalClaimBaht: 2000,
  vatRatePercent: 7,
} as const;

