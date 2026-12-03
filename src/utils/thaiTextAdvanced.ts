/**
 * ฟังก์ชันประมวลผลข้อความ ภาษาไทย แป้นพิมพ์ Kedmanee CSV/JSON Slug APA และ Morse (Pure Logic)
 */

// Kedmanee EN -> TH mapping (unshifted + shifted standard QWERTY)
const EN_TO_TH_KEDMANEE: Record<string, string> = {
  '1': 'ๅ', '!': '+', '2': '/', '@': '๑', '3': '-', '#': '๒', '4': 'ภ', '$': '๓',
  '5': 'ถ', '%': '๔', '6': 'ุ', '^': 'ู', '7': 'ึ', '&': '฿', '8': 'ค', '*': '๕',
  '9': 'ต', '(': '๖', '0': 'จ', ')': '๗', '-': 'ข', '_': '๘', '=': 'ช', '+': '๙',
  q: 'ๆ', Q: '๐', w: 'ไ', W: '"', e: 'ำ', E: 'ฎ', r: 'พ', R: 'ฑ', t: 'ะ', T: 'ธ',
  y: 'ั', Y: 'ํ', u: 'ี', U: '๊', i: 'ร', I: 'ณ', o: 'น', O: 'ฯ', p: 'ย', P: 'ญ',
  '[': 'บ', '{': 'ฐ', ']': 'ล', '}': ',', '\\': 'ฃ', '|': 'ฅ',
  a: 'ฟ', A: 'ฤ', s: 'ห', S: 'ฆ', d: 'ก', D: 'ฏ', f: 'ด', F: 'โ', g: 'เ', G: 'ฌ',
  h: '้', H: '็', j: '่', J: '๋', k: 'า', K: 'ษ', l: 'ส', L: 'ศ', ';': 'ว', ':': 'ซ',
  "'": 'ง', '"': '.',
  z: 'ผ', Z: '(', x: 'ป', X: ')', c: 'แ', C: 'ฉ', v: 'อ', V: 'ฮ', b: 'ิ', B: 'ฺ',
  n: 'ท', N: '์', m: 'ท', M: '?', ',': 'ม', '<': 'ฒ', '.': 'ใ', '>': 'ฬ', '/': 'ฝ', '?': 'ฦ',
};
// Fix key 'm' -> 'ท', 'n' -> 'ื'! Let's double-check standard Kedmanee bottom row:
// z=ผ x=ป c=แ v=อ b=ิ n=ื m=ท ,=ม .=ใ /=ฝ
EN_TO_TH_KEDMANEE.n = 'ื';
EN_TO_TH_KEDMANEE.m = 'ท';

const TH_TO_EN_KEDMANEE: Record<string, string> = {};
for (const [en, th] of Object.entries(EN_TO_TH_KEDMANEE)) {
  if (!TH_TO_EN_KEDMANEE[th]) {
    TH_TO_EN_KEDMANEE[th] = en;
  }
}

export function fixThaiKeyboardLayout(text: string, direction: 'auto' | 'en-to-th' | 'th-to-en' = 'auto'): string {
  let mode = direction;
  if (mode === 'auto') {
    const thaiChars = (text.match(/[\u0E00-\u0E7F]/g) ?? []).length;
    const latinChars = (text.match(/[A-Za-z]/g) ?? []).length;
    mode = thaiChars > latinChars ? 'th-to-en' : 'en-to-th';
  }
  const map = mode === 'en-to-th' ? EN_TO_TH_KEDMANEE : TH_TO_EN_KEDMANEE;
  return Array.from(text)
    .map((ch) => map[ch] ?? ch)
    .join('');
}

export function segmentThaiWords(text: string): string[] {
  if (!text) return [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('th', { granularity: 'word' });
    const out: string[] = [];
    for (const part of seg.segment(text)) {
      if (part.isWordLike) out.push(part.segment);
    }
    return out;
  }
  return text.trim().split(/\s+/).filter(Boolean);
}

const THAI_DIGITS = ['๐', '๑', '๒', '๓', '๔', '๕', '๖', '๗', '๘', '๙'];

export function convertThaiNumerals(text: string, to: 'thai' | 'arabic'): string {
  if (to === 'thai') {
    return text.replace(/[0-9]/g, (d) => THAI_DIGITS[Number(d)]);
  }
  return text.replace(/[๐-๙]/g, (d) => String(THAI_DIGITS.indexOf(d)));
}

export function dedupeAndSortLines(
  text: string,
  options: { dedupe: boolean; sort: 'none' | 'asc' | 'desc'; trimLines: boolean; ignoreEmpty: boolean },
): { result: string; originalCount: number; resultCount: number } {
  const rawLines = text.split(/\r?\n/);
  let lines = options.trimLines ? rawLines.map((l) => l.trim()) : [...rawLines];
  if (options.ignoreEmpty) {
    lines = lines.filter((l) => l.length > 0);
  }
  if (options.dedupe) {
    lines = Array.from(new Set(lines));
  }
  if (options.sort === 'asc') {
    lines.sort((a, b) => a.localeCompare(b, 'th'));
  } else if (options.sort === 'desc') {
    lines.sort((a, b) => b.localeCompare(a, 'th'));
  }
  return {
    result: lines.join('\n'),
    originalCount: rawLines.length,
    resultCount: lines.length,
  };
}

// Basic Royal Thai General System of Transcription (RTGS) table for readable Thai URL slugs
const THAI_TRANSLIT: Record<string, string> = {
  ก: 'k', ข: 'kh', ฃ: 'kh', ค: 'kh', ฅ: 'kh', ฆ: 'kh', ง: 'ng',
  จ: 'ch', ฉ: 'ch', ช: 'ch', ซ: 's', ฌ: 'ch', ญ: 'y', ฎ: 'd', ฏ: 't',
  ฐ: 'th', ฑ: 'th', ฒ: 'th', ณ: 'n', ด: 'd', ต: 't', ถ: 'th', ท: 'th',
  ธ: 'th', น: 'n', บ: 'b', ป: 'p', ผ: 'ph', ฝ: 'f', พ: 'ph', ฟ: 'f',
  ภ: 'ph', ม: 'm', ย: 'y', ร: 'r', ล: 'l', ว: 'w', ศ: 's', ษ: 's',
  ส: 's', ห: 'h', ฬ: 'l', อ: 'o', ฮ: 'h',
  'ะ': 'a', 'ั': 'a', 'า': 'a', 'ำ': 'am', 'ิ': 'i', 'ี': 'i', 'ึ': 'ue', 'ื': 'ue',
  'ุ': 'u', 'ู': 'u', 'เ': 'e', 'แ': 'ae', 'โ': 'o', 'ไ': 'ai', 'ใ': 'ai', 'ฤ': 'rue',
};

export function generateUrlSlug(text: string, mode: 'keep-thai' | 'transliterate-en' = 'transliterate-en'): string {
  const normalized = text.trim().toLowerCase();
  if (!normalized) return '';
  if (mode === 'keep-thai') {
    return normalized
      .replace(/[^\u0E00-\u0E7Fa-z0-9\s-]+/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
  }
  // Transliterate Thai chars to Latin
  let out = '';
  for (const ch of normalized) {
    if (/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(ch)) {
      if (THAI_TRANSLIT[ch]) out += THAI_TRANSLIT[ch];
      continue;
    }
    if (THAI_TRANSLIT[ch]) {
      out += THAI_TRANSLIT[ch];
    } else if (/[a-z0-9]/.test(ch)) {
      out += ch;
    } else if (/[\s_-]/.test(ch)) {
      out += '-';
    }
  }
  return out.replace(/-+/g, '-').replace(/^-|-$/g, '');
}

export function parseCsvToJson(csvText: string, delimiter = ','): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  const clean = csvText.replace(/^\uFEFF/, '');
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.trim() !== ''));
  if (nonEmptyRows.length < 2) {
    throw new Error('ข้อมูล CSV ต้องมีอย่างน้อย 1 แถวหัวตาราง (Header) และ 1 แถวข้อมูล');
  }

  const headers = nonEmptyRows[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
  return nonEmptyRows.slice(1).map((r) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] ?? '';
    });
    return obj;
  });
}

export function convertJsonToCsv(jsonText: string, delimiter = ','): string {
  const parsed = JSON.parse(jsonText) as unknown;
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('JSON ต้องเป็น Array ของ Object เช่น [{"name":"A"}]');
  }
  const headers = Array.from(
    new Set(
      parsed.flatMap((item) =>
        item && typeof item === 'object' ? Object.keys(item as Record<string, unknown>) : [],
      ),
    ),
  );
  if (headers.length === 0) {
    throw new Error('ไม่พบคีย์ข้อมูลในออบเจกต์ JSON');
  }

  const escapeCell = (val: unknown) => {
    const s = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (s.includes(delimiter) || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const lines = [headers.map(escapeCell).join(delimiter)];
  for (const item of parsed) {
    const rec = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
    lines.push(headers.map((h) => escapeCell(rec[h])).join(delimiter));
  }
  return lines.join('\n');
}

export function analyzeKeywordDensity(text: string): {
  totalWords: number;
  keywords: Array<{ word: string; count: number; densityPercent: number }>;
} {
  const words = segmentThaiWords(text)
    .map((w) => w.toLowerCase())
    .filter((w) => w.length > 1);
  const totalWords = words.length;
  const counts = new Map<string, number>();
  for (const w of words) {
    counts.set(w, (counts.get(w) ?? 0) + 1);
  }
  const keywords = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word, count]) => ({
      word,
      count,
      densityPercent: totalWords > 0 ? (count / totalWords) * 100 : 0,
    }));
  return { totalWords, keywords };
}

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..',
  '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
  '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
  '.': '.-.-.-', ',': '--..--', '?': '..--..', '/': '-..-.', '-': '-....-',
};

const REVERSE_MORSE: Record<string, string> = Object.fromEntries(
  Object.entries(MORSE_MAP).map(([k, v]) => [v, k]),
);

export function textToMorse(text: string): string {
  return text
    .toUpperCase()
    .trim()
    .split(/\s+/)
    .map((word) =>
      Array.from(word)
        .map((ch) => MORSE_MAP[ch] ?? '')
        .filter(Boolean)
        .join(' '),
    )
    .filter(Boolean)
    .join(' / ');
}

export function morseToText(morse: string): string {
  return morse
    .trim()
    .split(/\s*\/\s*|\s{3,}/)
    .map((word) =>
      word
        .trim()
        .split(/\s+/)
        .map((code) => REVERSE_MORSE[code] ?? '')
        .join(''),
    )
    .join(' ');
}

export function countUtf8Bytes(text: string): {
  characters: number;
  utf8Bytes: number;
  utf16Bytes: number;
} {
  const characters = Array.from(text).length;
  const utf8Bytes = new TextEncoder().encode(text).length;
  const utf16Bytes = text.length * 2;
  return { characters, utf8Bytes, utf16Bytes };
}

const THAI_LOREM_SENTENCES = [
  'การออกแบบประสบการณ์ผู้ใช้งานที่ดีต้องเริ่มจากการจัดลำดับความสำคัญของเนื้อหาและระยะห่างตัวอักษรภาษาไทยอย่างเหมาะสม',
  'ระบบประมวลผลบนเบราว์เซอร์ช่วยให้ผู้ใช้งานมั่นใจได้ว่าข้อมูลเอกสารสำคัญจะไม่ถูกส่งออกจากอุปกรณ์ส่วนตัว',
  'การเลือกใช้ฟอนต์ที่มีหัวและระยะบรรทัดที่โปร่งสบายตาช่วยเพิ่มความเร็วในการอ่านบทความบนหน้าจอมือถือได้มากยิ่งขึ้น',
  'นักพัฒนาซอฟต์แวร์ยุคใหม่มักทดสอบรูปแบบหน้าเว็บด้วยข้อความภาษาไทยจริงเพื่อป้องกันปัญหาวรรณยุกต์ซ้อนทับหรือตัดคำผิดตำแหน่ง',
  'การวางโครงสร้างข้อมูลและคำอธิบายประกอบหน้าเว็บไซต์อย่างเป็นระบบส่งผลดีต่อทั้งผู้อ่านและอันดับการค้นหาในระยะยาว',
  'ชุดเครื่องมือดิจิทัลที่ครบครันช่วยให้ทีมงานสามารถจัดการไฟล์ภาพ เอกสาร และตารางข้อมูลได้อย่างคล่องตัวในชีวิตประจำวัน',
  'ความเรียบง่ายและความชัดเจนของปุ่มคำสั่งคือหัวใจสำคัญที่ทำให้ผู้ใช้ทุกระดับสามารถเริ่มต้นใช้งานได้ทันทีโดยไม่ต้องเรียนรู้ซับซ้อน',
  'ก่อนนำเว็บไซต์ขึ้นใช้งานจริงควรตรวจสอบการแสดงผลทั้งโหมดสว่าง โหมดมืด และความกว้างหน้าจอขนาดเล็กอยู่เสมอ',
];

export function generateThaiLorem(paragraphs = 3, sentencesPerParagraph = 3): string {
  const pCount = Math.max(1, Math.min(20, Math.round(paragraphs)));
  const sCount = Math.max(1, Math.min(10, Math.round(sentencesPerParagraph)));
  const result: string[] = [];
  let cursor = 0;
  for (let p = 0; p < pCount; p++) {
    const parts: string[] = [];
    for (let s = 0; s < sCount; s++) {
      parts.push(THAI_LOREM_SENTENCES[cursor % THAI_LOREM_SENTENCES.length]);
      cursor++;
    }
    result.push(parts.join(' '));
  }
  return result.join('\n\n');
}

export function applyRegexFindReplace(
  input: string,
  pattern: string,
  replacement: string,
  flags: string,
): { result: string; matchCount: number; error?: string } {
  if (!pattern) {
    return { result: input, matchCount: 0 };
  }
  try {
    const countFlags = flags.includes('g') ? flags : `${flags}g`;
    const counterRe = new RegExp(pattern, countFlags);
    let matchCount = 0;
    for (const m of input.matchAll(counterRe)) {
      matchCount++;
      if (m[0] === '') counterRe.lastIndex++;
    }
    const replaceRe = new RegExp(pattern, flags);
    const result = input.replace(replaceRe, replacement);
    return { result, matchCount };
  } catch (err) {
    return {
      result: input,
      matchCount: 0,
      error: err instanceof Error ? `รูปแบบ Regex ไม่ถูกต้อง: ${err.message}` : 'รูปแบบ Regex ไม่ถูกต้อง',
    };
  }
}

function mapAsciiRanges(
  text: string,
  upperStart?: number,
  lowerStart?: number,
  digitStart?: number,
  exceptions?: Record<string, string>,
): string {
  return Array.from(text)
    .map((ch) => {
      if (exceptions?.[ch]) return exceptions[ch];
      const code = ch.charCodeAt(0);
      if (upperStart !== undefined && code >= 65 && code <= 90) {
        return String.fromCodePoint(upperStart + (code - 65));
      }
      if (lowerStart !== undefined && code >= 97 && code <= 122) {
        return String.fromCodePoint(lowerStart + (code - 97));
      }
      if (digitStart !== undefined && code >= 48 && code <= 57) {
        return String.fromCodePoint(digitStart + (code - 48));
      }
      return ch;
    })
    .join('');
}

export interface FancyStyleResult {
  id: string;
  label: string;
  text: string;
}

export function convertFancyUnicode(text: string): FancyStyleResult[] {
  const fullwidth = Array.from(text)
    .map((ch) => {
      const c = ch.charCodeAt(0);
      if (ch === ' ') return '　';
      if (c >= 33 && c <= 126) return String.fromCodePoint(c + 0xfee0);
      return ch;
    })
    .join('');

  return [
    { id: 'bold-serif', label: 'ตัวหนา Serif (Bold)', text: mapAsciiRanges(text, 0x1d400, 0x1d41a, 0x1d7ce) },
    { id: 'sans-bold', label: 'ตัวหนา Sans-Serif', text: mapAsciiRanges(text, 0x1d5d4, 0x1d5ee, 0x1d7ec) },
    {
      id: 'italic-serif',
      label: 'ตัวเอียง (Italic)',
      text: mapAsciiRanges(text, 0x1d434, 0x1d44e, undefined, { h: 'ℎ' }),
    },
    { id: 'bold-italic', label: 'ตัวหนาเอียง (Bold Italic)', text: mapAsciiRanges(text, 0x1d468, 0x1d482) },
    { id: 'monospace', label: 'ตัวพิมพ์ดีด (Monospace)', text: mapAsciiRanges(text, 0x1d670, 0x1d68a, 0x1d7f6) },
    {
      id: 'double-struck',
      label: 'เส้นคู่ (Double-Struck)',
      text: mapAsciiRanges(text, 0x1d538, 0x1d552, 0x1d7d8, {
        C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ',
      }),
    },
    {
      id: 'script-bold',
      label: 'ตัวเขียน (Cursive / Script)',
      text: mapAsciiRanges(text, 0x1d4d0, 0x1d4ea),
    },
    { id: 'circled', label: 'ตัวอักษรในวงกลม (Circled)', text: mapAsciiRanges(text, 0x24b6, 0x24d0) },
    { id: 'fullwidth', label: 'ตัวกว้างเต็มช่อง (Fullwidth)', text: fullwidth },
    { id: 'thai-star', label: 'กรอบดาวสวยงาม (ใช้ได้ทั้งไทย/อังกฤษ)', text: `★彡 ${text.trim() || 'ข้อความของคุณ'} 彡★` },
    { id: 'thai-bracket', label: 'กรอบหัวใจและประกาย', text: `✧･ﾟ: *✧･ﾟ ${text.trim() || 'ข้อความของคุณ'} ･ﾟ✧*:･ﾟ✧` },
    { id: 'thai-corner', label: 'วงเล็บมุมญี่ปุ่น 『 』', text: `『 ${text.trim() || 'ข้อความของคุณ'} 』` },
  ];
}

export function joinTextLines(
  text: string,
  options: { delimiter: string; trimLines: boolean; skipEmpty: boolean; quote?: string },
): string {
  let lines = text.split(/\r?\n/);
  if (options.trimLines) lines = lines.map((l) => l.trim());
  if (options.skipEmpty) lines = lines.filter((l) => l.length > 0);
  if (options.quote) lines = lines.map((l) => `${options.quote}${l}${options.quote}`);
  return lines.join(options.delimiter);
}

export function splitTextToLines(
  text: string,
  options: { delimiter: string; trimItems: boolean; skipEmpty: boolean },
): string {
  const delim = options.delimiter === '' ? ',' : options.delimiter;
  let items = text.split(delim);
  if (options.trimItems) items = items.map((i) => i.trim());
  if (options.skipEmpty) items = items.filter((i) => i.length > 0);
  return items.join('\n');
}

export interface ApaCitationInput {
  language: 'th' | 'en';
  sourceType: 'book' | 'article' | 'website' | 'thesis';
  authors: string;
  year: string;
  title: string;
  container: string; // publisher / journal / siteName / university
  volumeIssue?: string;
  pages?: string;
  urlOrDoi?: string;
  accessDate?: string;
}

export function buildApaCitation(input: ApaCitationInput): string {
  const author = input.authors.trim() || (input.language === 'th' ? 'ไม่ปรากฏชื่อผู้แต่ง' : 'Anonymous');
  const year = input.year.trim() || (input.language === 'th' ? 'ม.ป.ป.' : 'n.d.');
  const title = input.title.trim() || (input.language === 'th' ? 'ไม่มีชื่อเรื่อง' : 'Untitled');
  const container = input.container.trim();
  const vol = input.volumeIssue?.trim();
  const pages = input.pages?.trim();
  const url = input.urlOrDoi?.trim();
  const accessDate = input.accessDate?.trim();

  const parts: string[] = [`${author}. (${year}).`];

  if (input.sourceType === 'book') {
    parts.push(`${title}.`);
    if (container) parts.push(`${container}.`);
    if (url) parts.push(url);
  } else if (input.sourceType === 'article') {
    parts.push(`${title}.`);
    const journalChunk = [container, vol, pages].filter(Boolean).join(', ');
    if (journalChunk) parts.push(`${journalChunk}.`);
    if (url) parts.push(url);
  } else if (input.sourceType === 'website') {
    parts.push(`${title}.`);
    if (container) parts.push(`${container}.`);
    if (accessDate && url) {
      parts.push(input.language === 'th' ? `สืบค้น ${accessDate}, จาก ${url}` : `Retrieved ${accessDate}, from ${url}`);
    } else if (url) {
      parts.push(url);
    }
  } else {
    const degreeLabel = input.language === 'th' ? '[วิทยานิพนธ์ปริญญามหาบัณฑิต' : '[Master’s thesis';
    parts.push(container ? `${title} ${degreeLabel}, ${container}].` : `${title} ${degreeLabel}].`);
    if (url) parts.push(url);
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}
