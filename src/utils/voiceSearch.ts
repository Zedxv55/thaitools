const LEADING_FILLERS = [
  'ช่วยค้นหาเครื่องมือ',
  'ช่วยหาเครื่องมือ',
  'ค้นหาเครื่องมือ',
  'อยากได้เครื่องมือ',
  'หาเครื่องมือ',
  'ขอเครื่องมือ',
  'เปิดเครื่องมือ',
  'เครื่องมือสำหรับ',
  'เครื่องมือ',
  'ช่วยค้นหา',
  'ช่วยหา',
  'ค้นหา',
  'อยากได้',
  'เปิด',
  'หา',
  'ขอ',
];

const TRAILING_POLITE = ['หน่อยครับ', 'หน่อยค่ะ', 'หน่อยนะ', 'หน่อย', 'นะครับ', 'นะคะ', 'ครับ', 'ค่ะ', 'จ้า', 'นะ'];

export function cleanVoiceTranscript(raw: string): string {
  let text = (raw || '').trim().replace(/\s+/g, ' ');
  if (!text) return '';

  let changed = true;
  while (changed) {
    changed = false;
    for (const prefix of LEADING_FILLERS) {
      if (text.startsWith(prefix)) {
        text = text.slice(prefix.length).trim();
        changed = true;
        break;
      }
    }
  }

  changed = true;
  while (changed) {
    changed = false;
    for (const suffix of TRAILING_POLITE) {
      if (text.endsWith(suffix) && text.length > suffix.length) {
        text = text.slice(0, -suffix.length).trim();
        changed = true;
        break;
      }
    }
  }

  return text.trim();
}
