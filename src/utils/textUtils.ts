export interface WordCountStats {
  words: number;
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  lines: number;
  paragraphs: number;
  readingTimeMinutes: number;
}

/**
 * นับคำและสถิติข้อความ รองรับภาษาไทยด้วย Intl.Segmenter
 */
export function analyzeText(text: string): WordCountStats {
  if (!text) {
    return {
      words: 0,
      charactersWithSpaces: 0,
      charactersWithoutSpaces: 0,
      lines: 0,
      paragraphs: 0,
      readingTimeMinutes: 0,
    };
  }

  const charactersWithSpaces = Array.from(text).length;
  const charactersWithoutSpaces = Array.from(text.replace(/\s/g, '')).length;
  const lines = text.split(/\r?\n/).length;
  const paragraphs = text
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;

  let words = 0;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
    for (const seg of segmenter.segment(text)) {
      if (seg.isWordLike) {
        words++;
      }
    }
  } else {
    words = text
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;
  }

  const readingTimeMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));

  return {
    words,
    charactersWithSpaces,
    charactersWithoutSpaces,
    lines,
    paragraphs,
    readingTimeMinutes,
  };
}

export interface CleanTextOptions {
  collapseSpaces: boolean;
  removeBlankLines: boolean;
  trimLines: boolean;
  caseMode: 'none' | 'upper' | 'lower' | 'title' | 'sentence';
}

export function cleanText(text: string, options: CleanTextOptions): string {
  let lines = text.split(/\r?\n/);

  if (options.trimLines) {
    lines = lines.map((line) => line.trim());
  }

  if (options.collapseSpaces) {
    lines = lines.map((line) => line.replace(/[ \t\u00A0]+/g, ' '));
  }

  if (options.removeBlankLines) {
    lines = lines.filter((line) => line.trim().length > 0);
  }

  let result = lines.join('\n');

  switch (options.caseMode) {
    case 'upper':
      result = result.toUpperCase();
      break;
    case 'lower':
      result = result.toLowerCase();
      break;
    case 'title':
      result = result.replace(/\b([a-zA-Z])([a-zA-Z]*)/g, (_, first: string, rest: string) => {
        return first.toUpperCase() + rest.toLowerCase();
      });
      break;
    case 'sentence':
      result = result
        .toLowerCase()
        .replace(/(^\s*[a-zA-Z]|[.!?]\s+[a-zA-Z])/g, (match) => match.toUpperCase());
      break;
    default:
      break;
  }

  return result;
}

export function encodeBase64Utf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function decodeBase64Utf8(base64: string): string {
  const cleaned = base64.replace(/\s+/g, '');
  try {
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    throw new Error('ข้อมูล Base64 ไม่ถูกต้อง หรือไม่ได้เข้ารหัสแบบ UTF-8');
  }
}

export function encodeUrlSafe(input: string): string {
  return encodeURIComponent(input);
}

export function decodeUrlSafe(input: string): string {
  try {
    return decodeURIComponent(input);
  } catch {
    throw new Error('รูปแบบ URL Encoded ไม่ถูกต้อง (มีอักขระ % ที่ไม่สมบูรณ์)');
  }
}

export interface JsonValidationResult {
  valid: boolean;
  formatted?: string;
  minified?: string;
  errorMessage?: string;
  line?: number;
  column?: number;
}

export function formatAndValidateJson(input: string, indent: number | '\t' = 2): JsonValidationResult {
  if (!input.trim()) {
    return { valid: false, errorMessage: 'กรุณาวางข้อมูล JSON เพื่อตรวจสอบ' };
  }

  try {
    const parsed = JSON.parse(input);
    return {
      valid: true,
      formatted: JSON.stringify(parsed, null, indent),
      minified: JSON.stringify(parsed),
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'รูปแบบ JSON ไม่ถูกต้อง';
    let line: number | undefined;
    let column: number | undefined;

    // ดึงตำแหน่งจาก message ของ V8 / SpiderMonkey
    const posMatch = msg.match(/position\s+(\d+)/i);
    const lineColMatch = msg.match(/line\s+(\d+)\s+column\s+(\d+)/i);

    if (lineColMatch) {
      line = Number(lineColMatch[1]);
      column = Number(lineColMatch[2]);
    } else if (posMatch) {
      const pos = Number(posMatch[1]);
      const upToPos = input.slice(0, pos);
      const lines = upToPos.split('\n');
      line = lines.length;
      column = lines[lines.length - 1].length + 1;
    }

    return {
      valid: false,
      errorMessage:
        line && column
          ? `รูปแบบ JSON ไม่ถูกต้องที่บรรทัด ${line} คอลัมน์ ${column} (${msg})`
          : `รูปแบบ JSON ไม่ถูกต้อง (${msg})`,
      line,
      column,
    };
  }
}

export function parsePageRange(rangeStr: string, maxPages: number): number[] {
  const cleaned = rangeStr.replace(/\s+/g, '');
  if (!cleaned) {
    throw new Error('กรุณาระบุช่วงหน้าที่ต้องการแยก เช่น 1-3,5');
  }

  const tokens = cleaned.split(',');
  const selected = new Set<number>();

  for (const token of tokens) {
    if (!token) {
      throw new Error('รูปแบบช่วงหน้าไม่ถูกต้อง มีเครื่องหมายจุลภาค (,) เกิน');
    }

    if (token.includes('-')) {
      const parts = token.split('-');
      if (parts.length !== 2 || !/^\d+$/.test(parts[0]) || !/^\d+$/.test(parts[1])) {
        throw new Error(`รูปแบบช่วงหน้า "${token}" ไม่ถูกต้อง กรุณาใช้รูปแบบ เช่น 1-3`);
      }
      const start = Number(parts[0]);
      const end = Number(parts[1]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        throw new Error(`เลขหน้าต้องอยู่ระหว่าง 1 ถึง ${maxPages}`);
      }
      if (start > end) {
        throw new Error(`ช่วงหน้า "${token}" ไม่ถูกต้อง เลขหน้าเริ่มต้นต้องน้อยกว่าหรือเท่ากับเลขหน้าสิ้นสุด`);
      }
      for (let p = start; p <= end; p++) {
        selected.add(p - 1);
      }
    } else {
      if (!/^\d+$/.test(token)) {
        throw new Error(`เลขหน้า "${token}" ไม่ถูกต้อง กรุณากรอกเฉพาะตัวเลข`);
      }
      const page = Number(token);
      if (page < 1 || page > maxPages) {
        throw new Error(`เลขหน้า ${page} เกินจำนวนหน้าทั้งหมด (${maxPages} หน้า)`);
      }
      selected.add(page - 1);
    }
  }

  return Array.from(selected).sort((a, b) => a - b);
}
