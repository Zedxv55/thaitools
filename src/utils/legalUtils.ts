import { formatThaiOfficialDate, parseIsoDate } from './lifeUtils';
import {
  THAI_CIVIL_INTEREST_RATES,
  THAI_PUBLIC_HOLIDAYS_2026,
  THAI_STAMP_DUTY_RATES,
} from './rates';
import { convertNumberToThaiText } from './thaiNumber';

export function safeBahtWords(amount: number): string {
  try {
    return convertNumberToThaiText(amount.toFixed(2)).bahtText;
  } catch {
    return 'ศูนย์บาทถ้วน';
  }
}

export function safeThaiDateLabel(isoDate: string): string {
  try {
    return formatThaiOfficialDate(isoDate).thaiFullDate;
  } catch {
    return isoDate;
  }
}

export function calculateThaiCivilInterest(params: {
  principalBaht: number;
  annualRatePercent: number;
  days: number;
}): {
  principalBaht: number;
  interestBaht: number;
  totalPayableBaht: number;
  dailyInterestBaht: number;
  exceedsLegalCap15Pct: boolean;
  rateNote: string;
} {
  const principal = Math.max(0, params.principalBaht);
  const rate = Math.max(0, params.annualRatePercent);
  const days = Math.max(0, Math.round(params.days));
  const dailyInterest = (principal * (rate / 100)) / 365;
  const interestBaht = Math.round(dailyInterest * days * 100) / 100;
  const totalPayableBaht = Math.round((principal + interestBaht) * 100) / 100;
  const exceedsLegalCap15Pct = rate > THAI_CIVIL_INTEREST_RATES.maxContractLoanRatePercent;

  let rateNote = `ใช้อัตราดอกเบี้ยร้อยละ ${rate}% ต่อปี (ไม่เกินเพดาน 15% ตาม ป.พ.พ. ม.654)`;
  if (exceedsLegalCap15Pct) {
    rateNote = `คำเตือน: อัตราดอกเบี้ย ${rate}% เกินเพดานร้อยละ 15 ต่อปีตาม ป.พ.พ. ม.654 ดอกเบี้ยสัญญากู้อาจตกเป็นโมฆะ`;
  } else if (rate === THAI_CIVIL_INTEREST_RATES.statutoryDefaultRatePercent) {
    rateNote = 'ตรงตามอัตราร้อยละ 3 ต่อปี กรณีนิติกรรมไม่ได้กำหนดดอกเบี้ย (ป.พ.พ. ม.7)';
  } else if (rate === THAI_CIVIL_INTEREST_RATES.defaultInterestRatePercent) {
    rateNote = 'ตรงตามอัตราดอกเบี้ยผิดนัดร้อยละ 5 ต่อปี (3% + 2% ตาม ป.พ.พ. ม.224)';
  }

  return {
    principalBaht: principal,
    interestBaht,
    totalPayableBaht,
    dailyInterestBaht: Math.round(dailyInterest * 100) / 100,
    exceedsLegalCap15Pct,
    rateNote,
  };
}

export type StampDutyTypeId = (typeof THAI_STAMP_DUTY_RATES)[number]['id'];

export function calculateThaiStampDuty(
  typeId: StampDutyTypeId,
  amountBaht: number,
): {
  label: string;
  stampDutyBaht: number;
  ruleSummary: string;
} {
  const item = THAI_STAMP_DUTY_RATES.find((r) => r.id === typeId) ?? THAI_STAMP_DUTY_RATES[0];
  if ('flatStamp' in item) {
    return {
      label: item.label,
      stampDutyBaht: item.flatStamp,
      ruleSummary: `อัตราคงที่ ${item.flatStamp} บาทต่อฉบับ (ยกเว้นคู่ฉบับ/เงื่อนไขเฉพาะ)`,
    };
  }
  const safeAmt = Math.max(0, amountBaht);
  if (safeAmt === 0) {
    return {
      label: item.label,
      stampDutyBaht: 0,
      ruleSummary: 'กรุณาระบุมูลค่าสัญญาเพื่อคำนวณค่าอากรแสตมป์',
    };
  }
  const units = Math.ceil(safeAmt / item.unitBaht);
  let stamp = Math.max(item.minStamp, units * item.stampPerUnit);
  if ('maxStamp' in item && typeof item.maxStamp === 'number') {
    stamp = Math.min(item.maxStamp, stamp);
  }
  return {
    label: item.label,
    stampDutyBaht: stamp,
    ruleSummary: `คิด ${item.stampPerUnit} บาท ต่อทุก ${item.unitBaht.toLocaleString()} บาทหรือเศษของจำนวนเงิน${
      'maxStamp' in item ? ` (เพดานสูงสุด ${item.maxStamp.toLocaleString()} บาท)` : ''
    }`,
  };
}

export function calculateLegalDeadline(
  startIso: string,
  amount: number,
  unit: 'days' | 'months' | 'years',
): {
  rawDateIso: string;
  adjustedDateIso: string;
  adjustedDateThai: string;
  shiftedDays: number;
  shiftReasons: string[];
} {
  const dt = parseIsoDate(startIso);
  const safeAmt = Math.max(0, Math.round(amount));
  const raw = new Date(dt.getTime());

  if (unit === 'days') {
    raw.setUTCDate(raw.getUTCDate() + safeAmt);
  } else if (unit === 'months') {
    const targetMonth = raw.getUTCMonth() + safeAmt;
    const origDay = raw.getUTCDate();
    raw.setUTCDate(1);
    raw.setUTCMonth(targetMonth);
    const lastDay = new Date(Date.UTC(raw.getUTCFullYear(), raw.getUTCMonth() + 1, 0)).getUTCDate();
    raw.setUTCDate(Math.min(origDay, lastDay));
  } else {
    const targetYear = raw.getUTCFullYear() + safeAmt;
    const origMonth = raw.getUTCMonth();
    const origDay = raw.getUTCDate();
    raw.setUTCDate(1);
    raw.setUTCFullYear(targetYear);
    raw.setUTCMonth(origMonth);
    const lastDay = new Date(Date.UTC(targetYear, origMonth + 1, 0)).getUTCDate();
    raw.setUTCDate(Math.min(origDay, lastDay));
  }

  const holidayMap = new Map<string, string>(THAI_PUBLIC_HOLIDAYS_2026.map((h) => [h.date, h.nameTh]));
  const toIso = (d: Date) =>
    `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;

  const rawDateIso = toIso(raw);
  const cursor = new Date(raw.getTime());
  const shiftReasons: string[] = [];
  let shiftedDays = 0;

  while (shiftedDays < 30) {
    const iso = toIso(cursor);
    const dow = cursor.getUTCDay();
    const holidayName = holidayMap.get(iso);
    if (dow === 0 || dow === 6) {
      shiftReasons.push(`${iso} (${dow === 6 ? 'วันเสาร์' : 'วันอาทิตย์'})`);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      shiftedDays++;
    } else if (holidayName) {
      shiftReasons.push(`${iso} (${holidayName})`);
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      shiftedDays++;
    } else {
      break;
    }
  }

  const adjustedDateIso = toIso(cursor);
  return {
    rawDateIso,
    adjustedDateIso,
    adjustedDateThai: safeThaiDateLabel(adjustedDateIso),
    shiftedDays,
    shiftReasons,
  };
}

export function buildResignationLetter(input: {
  dateIso: string;
  recipientTitle: string;
  companyName: string;
  employeeName: string;
  position: string;
  department: string;
  lastWorkingDateIso: string;
  reason: string;
}): string {
  return `หนังสือขอลาออกจากงาน

เขียนที่ ${input.companyName || '..............................'}
วันที่ ${safeThaiDateLabel(input.dateIso)}

เรื่อง  ขอลาออกจากตำแหน่งงาน
เรียน   ${input.recipientTitle || 'ผู้จัดการฝ่ายทรัพยากรบุคคล / หัวหน้างาน'} ${input.companyName}

ข้าพเจ้า ${input.employeeName || '..............................'} ตำแหน่ง ${input.position || '....................'} สังกัดแผนก ${input.department || '....................'} มีความประสงค์ขอลาออกจากตำแหน่งงานของบริษัท ${input.companyName || '..............................'}

เนื่องจาก ${input.reason || 'มีภารกิจส่วนตัวและต้องการไปศึกษาต่อ/พัฒนาตนเองในสายอาชีพ'} ทั้งนี้ ข้าพเจ้าขอให้การลาออกมีผลตั้งแต่วันที่ ${safeThaiDateLabel(input.lastWorkingDateIso)} เป็นวันสุดท้ายของการปฏิบัติงาน

ระหว่างช่วงเวลาแจ้งล่วงหน้านี้ ข้าพเจ้ายินดีส่งมอบงาน เอกสาร และทรัพย์สินของบริษัทให้แก่ผู้รับผิดชอบแทนอย่างเรียบร้อยครบถ้วน จึงเรียนมาเพื่อโปรดพิจารณาอนุมัติ

ขอแสดงความนับถือ

ลงชื่อ ....................................................... ผู้ขอลาออก
(${input.employeeName || '............................................'})`;
}

export function buildThaiNdaDocument(input: {
  dateIso: string;
  disclosingParty: string;
  receivingParty: string;
  purpose: string;
  yearsDuration: number;
  isMutual: boolean;
}): string {
  const modeLabel = input.isMutual
    ? 'แบบต่างฝ่ายต่างเปิดเผยและรักษาความลับ (Mutual NDA)'
    : 'แบบฝ่ายเดียว (One-Way NDA)';
  return `สัญญารักษาความลับทางธุรกิจ (${modeLabel})

ทำที่ .........................................................
วันที่ ${safeThaiDateLabel(input.dateIso)}

สัญญานี้ทำขึ้นระหว่าง
ฝ่ายที่ 1: ${input.disclosingParty || '............................................'} ("ผู้เปิดเผยข้อมูล")
ฝ่ายที่ 2: ${input.receivingParty || '............................................'} ("ผู้รับข้อมูล")

ข้อ 1. วัตถุประสงค์
คู่สัญญาตกลงแลกเปลี่ยนข้อมูลอันเป็นความลับเพื่อใช้ประกอบการพิจารณา: ${input.purpose || 'การหารือความร่วมมือทางธุรกิจและการพัฒนาโครงการร่วมกัน'}

ข้อ 2. ข้อมูลอันเป็นความลับ (Confidential Information)
หมายถึง ข้อมูลทางเทคนิค แผนธุรกิจ รหัสซอร์สโค้ด รายชื่อลูกค้า ราคา ข้อมูลการเงิน หรือเอกสารใด ๆ ที่ฝ่ายหนึ่งส่งมอบให้อีกฝ่ายหนึ่งไม่ว่าในรูปแบบเอกสารหรือดิจิทัล โดยไม่รวมถึงข้อมูลที่เปิดเผยต่อสาธารณะอยู่แล้วโดยชอบด้วยกฎหมาย

ข้อ 3. หน้าที่ในการเก็บรักษาความลับ
${input.isMutual ? 'คู่สัญญาทั้งสองฝ่าย' : 'ผู้รับข้อมูล'} ตกลงเก็บรักษาข้อมูลความลับด้วยความระมัดระวังไม่น้อยกว่ามาตรฐานการดูแลข้อมูลลับของตนเอง ไม่เปิดเผยต่อบุคคลภายนอก และไม่นำไปใช้เพื่อประโยชน์ส่วนตนหรือแข่งขันทางธุรกิจเว้นแต่ได้รับความยินยอมเป็นลายลักษณ์อักษร

ข้อ 4. ระยะเวลาผูกพันและการส่งคืนข้อมูล
ข้อตกลงรักษาความลับนี้มีผลบังคับใช้เป็นระยะเวลา ${input.yearsDuration} ปี นับแต่วันทำสัญญา และเมื่อสิ้นสุดการหารือหรือเมื่อฝ่ายเจ้าของข้อมูลร้องขอ อีกฝ่ายต้องส่งคืนหรือทำลายสำเนาข้อมูลลับทั้งหมดโดยพลัน

เพื่อเป็นหลักฐาน คู่สัญญาจึงลงลายมือชื่อไว้เป็นสำคัญต่อหน้าพยาน

ลงชื่อ ........................................ ฝ่ายที่ 1    ลงชื่อ ........................................ ฝ่ายที่ 2
(${input.disclosingParty || '..............................'})      (${input.receivingParty || '..............................'})`;
}

export function buildSimpleLoanAgreement(input: {
  dateIso: string;
  lenderName: string;
  borrowerName: string;
  amountBaht: number;
  interestRatePercent: number;
  dueDateIso: string;
  bankAccountInfo: string;
}): string {
  const safeAmt = Math.max(0, input.amountBaht);
  const bahtWords = safeBahtWords(safeAmt);
  return `สัญญากู้ยืมเงิน

ทำที่ .........................................................
วันที่ ${safeThaiDateLabel(input.dateIso)}

สัญญากู้ยืมเงินฉบับนี้ทำขึ้นระหว่าง
1. ${input.lenderName || '............................................'} ซึ่งต่อไปในสัญญานี้เรียกว่า "ผู้ให้กู้" ฝ่ายหนึ่ง กับ
2. ${input.borrowerName || '............................................'} ซึ่งต่อไปในสัญญานี้เรียกว่า "ผู้กู้" อีกฝ่ายหนึ่ง

ข้อ 1. จำนวนเงินกู้และการรับเงิน
ผู้กู้ได้ตกลงกู้ยืมเงินจากผู้ให้กู้เป็นจำนวนเงินทั้งสิ้น ${safeAmt.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท (${bahtWords}) และผู้กู้ได้รับเงินจำนวนดังกล่าวครบถ้วนแล้วในวันทำสัญญานี้

ข้อ 2. อัตราดอกเบี้ย
ผู้กู้ตกลงชำระดอกเบี้ยในอัตราร้อยละ ${input.interestRatePercent}% ต่อปี (ตามกฎหมายกำหนดเพดานไม่เกินร้อยละ 15 ต่อปี ตาม ป.พ.พ. ม.654)

ข้อ 3. กำหนดการชำระคืนและช่องทางโอนเงิน
ผู้กู้ตกลงชำระคืนเงินต้นพร้อมดอกเบี้ยทั้งหมดให้แก่ผู้ให้กู้ภายในวันที่ ${safeThaiDateLabel(input.dueDateIso)} โดยโอนเข้าบัญชี: ${input.bankAccountInfo || 'ระบุเลขบัญชีธนาคารของผู้ให้กู้'}

ข้อ 4. การผิดนัดชำระ
หากผู้กู้ผิดนัดไม่ชำระเงินตามกำหนด ผู้กู้ยอมรับผิดชดใช้ดอกเบี้ยผิดนัดและค่าติดตามทวงถามตามที่กฎหมายอนุญาต

สัญญานี้ทำขึ้นสองฉบับมีข้อความถูกต้องตรงกัน (หมายเหตุ: กู้ยืมเงินเกิน 2,000 บาท ต้องมีหลักฐานเป็นหนังสือลงลายมือชื่อผู้กู้ และติดอากรแสตมป์ 1 บาท ต่อทุก 2,000 บาท หรือเศษ)

ลงชื่อ ........................................ ผู้ให้กู้      ลงชื่อ ........................................ ผู้กู้
(${input.lenderName || '..............................'})      (${input.borrowerName || '..............................'})

ลงชื่อ ........................................ พยาน 1       ลงชื่อ ........................................ พยาน 2`;
}

export function buildResidentialLeaseDocument(input: {
  dateIso: string;
  landlordName: string;
  tenantName: string;
  propertyAddress: string;
  monthlyRentBaht: number;
  depositBaht: number;
  leaseMonths: number;
  startDateIso: string;
}): string {
  const rentWords = safeBahtWords(input.monthlyRentBaht);
  const depositWords = safeBahtWords(input.depositBaht);
  return `สัญญาเช่าที่อยู่อาศัย / ห้องชุด

วันที่ ${safeThaiDateLabel(input.dateIso)}

คู่สัญญาฝ่ายให้เช่า: ${input.landlordName || '............................................'} ("ผู้ให้เช่า")
คู่สัญญาฝ่ายเช่า: ${input.tenantName || '............................................'} ("ผู้เช่า")

ข้อ 1. ทรัพย์สินที่เช่า
ผู้ให้เช่าตกลงให้เช่าและผู้เช่าตกลงเช่าทรัพย์สินตั้งอยู่ที่: ${input.propertyAddress || '................................................................'} เพื่อใช้เป็นที่อยู่อาศัยเท่านั้น

ข้อ 2. ระยะเวลาการเช่า
มีกำหนดระยะเวลา ${input.leaseMonths} เดือน เริ่มตั้งแต่วันที่ ${safeThaiDateLabel(input.startDateIso)} เป็นต้นไป

ข้อ 3. ค่าเช่าและเงินประกันความเสียหาย
- ค่าเช่ารายเดือน เดือนละ ${input.monthlyRentBaht.toLocaleString()} บาท (${rentWords}) ชำระล่วงหน้าภายในวันที่ 5 ของทุกเดือน
- เงินประกันความเสียหายจำนวน ${input.depositBaht.toLocaleString()} บาท (${depositWords}) ซึ่งผู้ให้เช่าจะคืนให้เมื่อสิ้นสุดสัญญาและหักค่าเสียหายหรือค่าน้ำ-ค่าไฟค้างชำระแล้ว

ข้อ 4. ค่าสาธารณูปโภคและการดูแลรักษา
ผู้เช่าเป็นผู้รับผิดชอบค่าน้ำประปา ค่าไฟฟ้า และค่าอินเทอร์เน็ตตามใบแจ้งหนี้จริง ไม่ดัดแปลงต่อเติมโครงสร้างทรัพย์สินโดยไม่ได้รับอนุญาตเป็นลายลักษณ์อักษร

ลงชื่อ ........................................ ผู้ให้เช่า     ลงชื่อ ........................................ ผู้เช่า`;
}

export function buildPdpaPrivacyNotice(input: {
  orgName: string;
  contactEmail: string;
  collectedData: string;
  purposes: string;
  retentionYears: number;
}): string {
  return `นโยบายคุ้มครองข้อมูลส่วนบุคคล (Privacy Notice / PDPA)
บริษัท/องค์กร: ${input.orgName || '..............................'}

1. ข้อมูลส่วนบุคคลที่เราเก็บรวบรวม
เราอาจเก็บรวบรวมข้อมูลที่จำเป็น ได้แก่ ${input.collectedData || 'ชื่อ-นามสกุล อีเมล เบอร์โทรศัพท์ ข้อมูลการทำธุรกรรม และข้อมูลการใช้งานเว็บไซต์'}

2. วัตถุประสงค์และฐานทางกฎหมายในการประมวลผล
ใช้เพื่อ ${input.purposes || 'การให้บริการ การติดต่อประสานงาน การปฏิบัติตามสัญญา และการปฏิบัติตามหน้าที่ตามกฎหมาย'} ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)

3. ระยะเวลาการเก็บรักษาข้อมูล
เราจะจัดเก็บข้อมูลไว้เป็นระยะเวลาไม่เกิน ${input.retentionYears} ปี นับจากวันสิ้นสุดความสัมพันธ์ทางสัญญา หรือตามที่กฎหมายบัญญัติไว้

4. สิทธิของเจ้าของข้อมูลส่วนบุคคล
ท่านมีสิทธิขอเข้าถึง ขอรับสำเนา ขอแก้ไขให้ถูกต้อง ขอให้ลบหรือทำลาย ขอระงับการใช้ และขอเพิกถอนความยินยอมได้ตลอดเวลา

5. ช่องทางติดต่อผู้ควบคุมข้อมูลส่วนบุคคล (DPO / ผู้ประสานงาน)
ติดต่อได้ที่อีเมล: ${input.contactEmail || 'privacy@example.com'}`;
}

export function buildPowerOfAttorney(input: {
  dateIso: string;
  grantorName: string;
  granteeName: string;
  matterDescription: string;
  authorityType: 'single' | 'multi';
}): string {
  const stampNeeded = input.authorityType === 'single' ? 10 : 30;
  return `หนังสือมอบอำนาจ

เขียนที่ .........................................................
วันที่ ${safeThaiDateLabel(input.dateIso)}

โดยหนังสือฉบับนี้ ข้าพเจ้า ${input.grantorName || '............................................'} ("ผู้มอบอำนาจ") ขอมอบอำนาจให้ ${input.granteeName || '............................................'} ("ผู้รับมอบอำนาจ") เป็นผู้มีอำนาจกระทำการแทนข้าพเจ้าในกิจการดังต่อไปนี้:

รายละเอียดเรื่องที่มอบอำนาจ:
${input.matterDescription || 'ยื่นคำร้อง ติดต่อสอบถาม รับเอกสาร และลงนามในเอกสารที่เกี่ยวข้องแทนข้าพเจ้าจนกว่าจะแล้วเสร็จ'}

การกระทำใดที่ผู้รับมอบอำนาจได้กระทำไปภายในขอบอำนาจแห่งหนังสือฉบับนี้ ให้ถือเสมือนหนึ่งว่าเป็นการกระทำของข้าพเจ้าเองทุกประการ

(หมายเหตุอ้างอิง: กรุณาแนบสำเนาบัตรประจำตัวประชาชนพร้อมรับรองสำเนาถูกต้องของทั้งสองฝ่าย และติดอากรแสตมป์ ${stampNeeded} บาทสำหรับ${input.authorityType === 'single' ? 'มอบอำนาจครั้งเดียว' : 'มอบอำนาจหลายครั้ง'})

ลงชื่อ ........................................ ผู้มอบอำนาจ   ลงชื่อ ........................................ ผู้รับมอบอำนาจ`;
}

export function buildPaymentReceiptVoucher(input: {
  dateIso: string;
  payerName: string;
  receiverName: string;
  receiverIdMasked: string;
  description: string;
  amountBaht: number;
  paymentMethod: string;
}): string {
  const safeAmt = Math.max(0, input.amountBaht);
  return `ใบสำคัญรับเงิน (Payment Receipt Voucher)

วันที่ ${safeThaiDateLabel(input.dateIso)}
ข้าพเจ้า ${input.receiverName || '............................................'} (เลขประจำตัว/อ้างอิง: ${input.receiverIdMasked || 'ระบุเฉพาะเท่าที่จำเป็น'})

ได้รับเงินจาก: ${input.payerName || '............................................'}
รายการ: ${input.description || 'ค่าบริการ / ค่าจ้างทำของ'}
เป็นจำนวนเงิน: ${safeAmt.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} บาท (${safeBahtWords(safeAmt)})
ชำระโดย: ${input.paymentMethod || 'โอนเงินผ่านบัญชีธนาคาร'}

ข้าพเจ้าขอรับรองว่าได้รับเงินจำนวนดังกล่าวไว้ถูกต้องครบถ้วนแล้ว

ลงชื่อ ........................................ ผู้รับเงิน      ลงชื่อ ........................................ ผู้จ่ายเงิน`;
}

export function buildDemandPaymentNotice(input: {
  dateIso: string;
  creditorName: string;
  debtorName: string;
  debtBasis: string;
  amountBaht: number;
  graceDays: number;
  contactInfo: string;
}): string {
  return `หนังสือบอกกล่าวทวงถามให้ชำระหนี้

วันที่ ${safeThaiDateLabel(input.dateIso)}

เรื่อง  ขอให้ชำระหนี้ค้างชำระ
เรียน   ${input.debtorName || '............................................'}

ตามที่ท่านได้ ${input.debtBasis || 'ทำสัญญา/ตกลงซื้อขายหรือกู้ยืมเงินกับข้าพเจ้า'} และมียอดหนี้ค้างชำระจำนวน ${input.amountBaht.toLocaleString('th-TH', { minimumFractionDigits: 2 })} บาท (${safeBahtWords(input.amountBaht)}) ซึ่งครบกำหนดชำระไปแล้วนั้น

บัดนี้ ข้าพเจ้า ${input.creditorName || '............................................'} จึงขอมีหนังสือฉบับนี้บอกกล่าวทวงถามให้ท่านนำเงินจำนวนดังกล่าวมาชำระให้ครบถ้วนภายใน ${input.graceDays} วัน นับแต่วันที่ได้รับหนังสือฉบับนี้ โดยติดต่อชำระที่: ${input.contactInfo || 'ระบุช่องทางติดต่อและเลขบัญชีรับชำระ'}

หากพ้นกำหนดเวลาดังกล่าวยังเพิกเฉย ข้าพเจ้าจำเป็นต้องดำเนินการตามสิทธิ์ที่มีอยู่ตามกฎหมายต่อไป จึงเรียนมาเพื่อโปรดดำเนินการ

ขอแสดงความนับถือ

ลงชื่อ ........................................ เจ้าหนี้ผู้บอกกล่าว`;
}

export function buildFreelanceServiceContract(input: {
  dateIso: string;
  clientName: string;
  freelancerName: string;
  scopeOfWork: string;
  totalFeeBaht: number;
  deliverableDateIso: string;
  revisionLimit: number;
}): string {
  const deposit50 = Math.round(input.totalFeeBaht * 0.5);
  const remain50 = Math.max(0, input.totalFeeBaht - deposit50);
  return `สัญญาจ้างทำของ / จ้างบริการฟรีแลนซ์

วันที่ ${safeThaiDateLabel(input.dateIso)}

ผู้ว่าจ้าง: ${input.clientName || '............................................'} ("ผู้ว่าจ้าง")
ผู้รับจ้าง: ${input.freelancerName || '............................................'} ("ผู้รับจ้าง")

ข้อ 1. ขอบเขตงานที่จ้าง (Scope of Work)
${input.scopeOfWork || 'ออกแบบและพัฒนาผลงานตามรายละเอียดที่คู่สัญญาตกลงร่วมกัน'}

ข้อ 2. กำหนดส่งมอบและการแก้ไขงาน
ผู้รับจ้างตกลงส่งมอบงานฉบับสมบูรณ์ภายในวันที่ ${safeThaiDateLabel(input.deliverableDateIso)} โดยครอบคลุมการปรับแก้ไขภายในขอบเขตเดิมไม่เกิน ${input.revisionLimit} ครั้ง

ข้อ 3. ค่าตอบแทนและการแบ่งงวดชำระ
ค่าจ้างรวมทั้งสิ้น ${input.totalFeeBaht.toLocaleString()} บาท (${safeBahtWords(input.totalFeeBaht)}) แบ่งชำระเป็น 2 งวด:
- งวดที่ 1 (50% มัดจำเริ่มงาน): ${deposit50.toLocaleString()} บาท
- งวดที่ 2 (50% เมื่อส่งมอบงาน): ${remain50.toLocaleString()} บาท

ข้อ 4. ทรัพย์สินทางปัญญา
เมื่อผู้ว่าจ้างชำระค่าจ้างครบถ้วนทุกงวดแล้ว สิทธิ์ในผลงานฉบับสมบูรณ์ที่จัดทำตามสัญญานี้ให้ตกเป็นของผู้ว่าจ้าง

ลงชื่อ ........................................ ผู้ว่าจ้าง      ลงชื่อ ........................................ ผู้รับจ้าง`;
}
