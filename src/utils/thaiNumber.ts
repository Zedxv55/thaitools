const THAI_DIGITS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'] as const;
const THAI_POSITIONS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน'] as const;

/**
 * แปลงตัวเลขจำนวนเต็มบวก (string ของตัวเลขล้วน) เป็นคำอ่านภาษาไทย
 * รองรับหลักล้านซ้อนล้านไม่จำกัดความยาว และกฎ เอ็ด / ยี่ ถูกต้องตามราชบัณฑิตยสภา
 */
export function integerStringToThaiWords(digitsStr: string): string {
  const cleaned = digitsStr.replace(/^0+/, '');
  if (cleaned === '') {
    return THAI_DIGITS[0];
  }

  // แบ่งกลุ่มละ 6 หลักจากขวาไปซ้าย (กลุ่มหน่วย-แสน, กลุ่มล้าน, กลุ่มล้านล้าน, ...)
  const groups: string[] = [];
  for (let end = cleaned.length; end > 0; end -= 6) {
    const start = Math.max(0, end - 6);
    groups.unshift(cleaned.slice(start, end));
  }

  let result = '';
  const totalGroups = groups.length;

  for (let gIdx = 0; gIdx < totalGroups; gIdx++) {
    const group = groups[gIdx];
    const groupVal = Number(group);
    const millionPower = totalGroups - 1 - gIdx;
    const hasHigherNonZero = groups.slice(0, gIdx).some((g) => Number(g) > 0);

    if (groupVal > 0) {
      result += readSixDigitGroup(group, hasHigherNonZero);
    }

    // เติมคำว่า "ล้าน" ตามระดับกลุ่ม ตราบใดที่ยังมีตัวเลขในกลุ่มนี้หรือกลุ่มล้านก่อนหน้าที่ไม่ใช่ 0
    if (millionPower > 0) {
      const hasNonZeroSoFar = hasHigherNonZero || groupVal > 0;
      if (hasNonZeroSoFar) {
        result += 'ล้าน';
      }
    }
  }

  return result;
}

function readSixDigitGroup(group: string, hasHigherGroupNonZero: boolean): string {
  const len = group.length;
  let out = '';

  for (let i = 0; i < len; i++) {
    const digit = Number(group[i]);
    const pos = len - 1 - i; // 0 = หน่วย, 1 = สิบ, 2 = ร้อย, 3 = พัน, 4 = หมื่น, 5 = แสน

    if (digit === 0) continue;

    if (pos === 1 && digit === 1) {
      out += 'สิบ';
    } else if (pos === 1 && digit === 2) {
      out += 'ยี่สิบ';
    } else if (
      pos === 0 &&
      digit === 1 &&
      (hasHigherGroupNonZero || (len > 1 && Number(group.slice(0, len - 1)) > 0))
    ) {
      out += 'เอ็ด';
    } else {
      out += THAI_DIGITS[digit] + THAI_POSITIONS[pos];
    }
  }

  return out;
}

export interface ThaiNumberResult {
  bahtText: string;
  generalText: string;
  normalizedNumber: string;
}

/**
 * แปลงสตริงตัวเลขเป็นคำอ่านภาษาไทย (ทั้งแบบบาท/สตางค์ และแบบอ่านตัวเลขทั่วไป)
 */
export function convertNumberToThaiText(rawInput: string): ThaiNumberResult {
  const trimmed = rawInput.replace(/,/g, '').trim();
  if (!trimmed) {
    throw new Error('กรุณากรอกตัวเลขที่ต้องการแปลง');
  }

  const match = trimmed.match(/^([+-])?(\d+)?(?:\.(\d*))?$/);
  if (!match || (!match[2] && !match[3])) {
    throw new Error('รูปแบบตัวเลขไม่ถูกต้อง กรุณากรอกเฉพาะตัวเลขและจุดทศนิยม (เช่น 1234.50)');
  }

  const isNegative = match[1] === '-';
  const intPartRaw = match[2] ?? '0';
  const decPartRaw = match[3] ?? '';

  if (intPartRaw.length > 36) {
    throw new Error('ตัวเลขยาวเกิน 36 หลัก กรุณาลดจำนวนหลักลง');
  }

  const intNormalized = intPartRaw.replace(/^0+/, '') || '0';
  const prefix = isNegative && (intNormalized !== '0' || Number(decPartRaw || '0') > 0) ? 'ลบ' : '';

  // 1. คำอ่านตัวเลขทั่วไป (อ่านทศนิยมทีละหลักหลังคำว่า "จุด")
  let generalText = prefix + integerStringToThaiWords(intNormalized);
  if (decPartRaw.length > 0) {
    generalText += 'จุด' + decPartRaw.split('').map((d) => THAI_DIGITS[Number(d)]).join('');
  }

  // 2. คำอ่านจำนวนเงินบาท/สตางค์ (ปัดทศนิยมเป็น 2 ตำแหน่งตามหลักบัญชี)
  let bahtIntStr = intNormalized;
  let satangNum = 0;

  if (decPartRaw.length > 0) {
    // ปัดเศษที่หลักที่ 3 แบบ half-up
    const padded = (decPartRaw + '000').slice(0, 3);
    const firstTwo = Number(padded.slice(0, 2));
    const third = Number(padded[2]);
    satangNum = third >= 5 ? firstTwo + 1 : firstTwo;

    if (satangNum >= 100) {
      satangNum = 0;
      bahtIntStr = incrementDigitString(bahtIntStr);
    }
  }

  const bahtWords = integerStringToThaiWords(bahtIntStr);
  let bahtText: string;

  if (bahtIntStr === '0' && satangNum === 0) {
    bahtText = 'ศูนย์บาทถ้วน';
  } else if (satangNum === 0) {
    bahtText = `${prefix}${bahtWords}บาทถ้วน`;
  } else {
    const satangWords = integerStringToThaiWords(String(satangNum));
    if (bahtIntStr === '0') {
      bahtText = `${prefix}${satangWords}สตางค์`;
    } else {
      bahtText = `${prefix}${bahtWords}บาท${satangWords}สตางค์`;
    }
  }

  const normalizedNumber =
    (isNegative ? '-' : '') +
    intNormalized +
    (decPartRaw.length > 0 ? `.${decPartRaw}` : '');

  return {
    bahtText,
    generalText,
    normalizedNumber,
  };
}

function incrementDigitString(numStr: string): string {
  const digits = numStr.split('').map(Number);
  let carry = 1;
  for (let i = digits.length - 1; i >= 0 && carry > 0; i--) {
    const sum = digits[i] + carry;
    digits[i] = sum % 10;
    carry = Math.floor(sum / 10);
  }
  if (carry > 0) {
    digits.unshift(carry);
  }
  return digits.join('');
}
