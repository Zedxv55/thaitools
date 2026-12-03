export type PromptPayTargetType = 'mobile' | 'national_id' | 'ewallet';

/**
 * คำนวณ CRC16-CCITT (False): Polynomial 0x1021, Initial 0xFFFF
 * คืนค่าเป็นรหัสฐาน 16 ตัวพิมพ์ใหญ่ 4 หลักตามมาตรฐาน EMVCo PromptPay
 */
export function crc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function formatTlv(tag: string, value: string): string {
  const length = value.length.toString().padStart(2, '0');
  return `${tag}${length}${value}`;
}

export function sanitizePromptPayTarget(raw: string): string {
  return raw.replace(/[\s-]/g, '').trim();
}

export function detectPromptPayType(cleaned: string): PromptPayTargetType | null {
  if (/^0\d{9}$/.test(cleaned) || /^66\d{9}$/.test(cleaned)) {
    return 'mobile';
  }
  if (/^\d{13}$/.test(cleaned)) {
    return 'national_id';
  }
  if (/^\d{15}$/.test(cleaned)) {
    return 'ewallet';
  }
  return null;
}

export interface PromptPayOptions {
  target: string;
  amount?: number;
}

/**
 * สร้าง EMVCo PromptPay Payload พร้อมตรวจสอบความถูกต้องของเบอร์โทร/บัตรประชาชน/e-Wallet
 */
export function generatePromptPayPayload({ target, amount }: PromptPayOptions): {
  payload: string;
  targetType: PromptPayTargetType;
  formattedTarget: string;
} {
  const cleaned = sanitizePromptPayTarget(target);
  if (!cleaned) {
    throw new Error('กรุณากรอกเบอร์โทรศัพท์ เลขบัตรประชาชน หรือ e-Wallet ID');
  }

  const targetType = detectPromptPayType(cleaned);
  if (!targetType) {
    throw new Error(
      'รูปแบบหมายเลข PromptPay ไม่ถูกต้อง (รองรับเบอร์มือถือ 10 หลัก, เลขบัตรประชาชน 13 หลัก หรือ e-Wallet 15 หลัก)',
    );
  }

  let subTag = '01';
  let targetValue = cleaned;

  if (targetType === 'mobile') {
    subTag = '01';
    if (cleaned.startsWith('0')) {
      targetValue = '0066' + cleaned.slice(1);
    } else if (cleaned.startsWith('66')) {
      targetValue = '00' + cleaned;
    }
  } else if (targetType === 'national_id') {
    subTag = '02';
    targetValue = cleaned;
  } else {
    subTag = '03';
    targetValue = cleaned;
  }

  const merchantAccountInfo = formatTlv(
    '29',
    formatTlv('00', 'A000000677010111') + formatTlv(subTag, targetValue),
  );

  const hasAmount = typeof amount === 'number' && !Number.isNaN(amount) && amount > 0;
  if (typeof amount === 'number' && !Number.isNaN(amount) && amount < 0) {
    throw new Error('จำนวนเงินต้องไม่ติดลบ');
  }
  if (typeof amount === 'number' && amount > 100_000_000) {
    throw new Error('จำนวนเงินสูงเกินกว่าที่กำหนด');
  }

  const pointOfInitiation = formatTlv('01', hasAmount ? '12' : '11');
  const parts = [
    formatTlv('00', '01'),
    pointOfInitiation,
    merchantAccountInfo,
    formatTlv('53', '764'), // THB
    hasAmount ? formatTlv('54', amount!.toFixed(2)) : '',
    formatTlv('58', 'TH'),
    '6304',
  ];

  const payloadWithoutCrc = parts.join('');
  const crc = crc16Ccitt(payloadWithoutCrc);

  return {
    payload: payloadWithoutCrc + crc,
    targetType,
    formattedTarget: cleaned,
  };
}
