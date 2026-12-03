/**
 * ฟังก์ชันคำนวณและประมวลผลสำหรับเครื่องมือนักพัฒนา (Pure Logic 100%)
 */

export interface ColorBreakdown {
  hex: string;
  rgb: { r: number; g: number; b: number };
  hsl: { h: number; s: number; l: number };
  cmyk: { c: number; m: number; y: number; k: number };
  rgbString: string;
  hslString: string;
  cmykString: string;
}

export function parseAndConvertColor(input: string): ColorBreakdown | null {
  const clean = input.trim();
  let r = 0;
  let g = 0;
  let b = 0;

  if (/^#?[0-9a-fA-F]{3}$/.test(clean)) {
    const hex = clean.replace('#', '');
    r = parseInt(hex[0] + hex[0], 16);
    g = parseInt(hex[1] + hex[1], 16);
    b = parseInt(hex[2] + hex[2], 16);
  } else if (/^#?[0-9a-fA-F]{6}$/.test(clean)) {
    const hex = clean.replace('#', '');
    r = parseInt(hex.slice(0, 2), 16);
    g = parseInt(hex.slice(2, 4), 16);
    b = parseInt(hex.slice(4, 6), 16);
  } else {
    const rgbMatch = clean.match(/^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i);
    if (!rgbMatch) return null;
    r = Math.min(255, Math.max(0, Number(rgbMatch[1])));
    g = Math.min(255, Math.max(0, Number(rgbMatch[2])));
    b = Math.min(255, Math.max(0, Number(rgbMatch[3])));
  }

  const hex = `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase()}`;

  // RGB -> HSL
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h /= 6;
  }

  const hsl = {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };

  // RGB -> CMYK
  const k = 1 - Math.max(rn, gn, bn);
  const c = k === 1 ? 0 : (1 - rn - k) / (1 - k);
  const m = k === 1 ? 0 : (1 - gn - k) / (1 - k);
  const y = k === 1 ? 0 : (1 - bn - k) / (1 - k);
  const cmyk = {
    c: Math.round(c * 100),
    m: Math.round(m * 100),
    y: Math.round(y * 100),
    k: Math.round(k * 100),
  };

  return {
    hex,
    rgb: { r, g, b },
    hsl,
    cmyk,
    rgbString: `rgb(${r}, ${g}, ${b})`,
    hslString: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`,
    cmykString: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)`,
  };
}

function decodeBase64UrlToUtf8(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (b64url.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export interface DecodedJwt {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  isExpired: boolean | null;
  expiresAtIso: string | null;
  issuedAtIso: string | null;
}

export function decodeJwtToken(token: string, nowMs = Date.now()): DecodedJwt {
  const parts = token.trim().split('.');
  if (parts.length !== 3 || !parts[0] || !parts[1]) {
    throw new Error('รูปแบบ JWT Token ไม่ถูกต้อง (ต้องมี 3 ส่วนคั่นด้วยจุด: Header.Payload.Signature)');
  }
  let header: Record<string, unknown>;
  let payload: Record<string, unknown>;
  try {
    header = JSON.parse(decodeBase64UrlToUtf8(parts[0])) as Record<string, unknown>;
    payload = JSON.parse(decodeBase64UrlToUtf8(parts[1])) as Record<string, unknown>;
  } catch {
    throw new Error('ไม่สามารถถอดรหัส JSON จากส่วน Header หรือ Payload ของ JWT ได้');
  }

  const exp = typeof payload.exp === 'number' ? payload.exp : null;
  const iat = typeof payload.iat === 'number' ? payload.iat : null;

  return {
    header,
    payload,
    signature: parts[2],
    isExpired: exp !== null ? exp * 1000 < nowMs : null,
    expiresAtIso: exp !== null ? new Date(exp * 1000).toISOString() : null,
    issuedAtIso: iat !== null ? new Date(iat * 1000).toISOString() : null,
  };
}

const CROCKFORD_BASE32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export function generateUlid(timestampMs = Date.now()): string {
  let t = Math.max(0, Math.floor(timestampMs));
  const timeChars = new Array<string>(10);
  for (let i = 9; i >= 0; i--) {
    timeChars[i] = CROCKFORD_BASE32[t % 32];
    t = Math.floor(t / 32);
  }
  const randomBytes = new Uint8Array(16);
  crypto.getRandomValues(randomBytes);
  let randStr = '';
  for (let i = 0; i < 16; i++) {
    randStr += CROCKFORD_BASE32[randomBytes[i] % 32];
  }
  return timeChars.join('') + randStr;
}

export function generateUuidV4(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function unescapeHtml(str: string): string {
  return str
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

export function formatSqlQuery(sql: string): string {
  const keywords = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'JOIN',
    'ON', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION',
    'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM', 'AND', 'OR',
  ];
  let out = sql.trim().replace(/\s+/g, ' ');
  if (!out) return '';
  for (const kw of keywords) {
    const re = new RegExp(`\\b${kw.replace(/\s+/g, '\\s+')}\\b`, 'gi');
    out = out.replace(re, kw);
  }
  const newlineKeywords = [
    'SELECT', 'FROM', 'WHERE', 'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'JOIN',
    'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET', 'UNION ALL', 'UNION',
    'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
  ];
  for (const kw of newlineKeywords) {
    const re = new RegExp(`\\s+(${kw})\\b`, 'g');
    out = out.replace(re, `\n$1`);
  }
  out = out.replace(/\s+(AND|OR)\b/g, '\n  $1');
  out = out.replace(/,\s*/g, ',\n  ');
  return out.trim();
}

function ipToUint32(ip: string): number {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) throw new Error('รูปแบบ IPv4 ไม่ถูกต้อง (เช่น 192.168.1.0)');
  let num = 0;
  for (const p of parts) {
    if (!/^\d+$/.test(p)) throw new Error('IPv4 ต้องเป็นตัวเลข 0–255 เท่านั้น');
    const oct = Number(p);
    if (oct < 0 || oct > 255) throw new Error('แต่ละหลักของ IPv4 ต้องอยู่ระหว่าง 0 ถึง 255');
    num = ((num << 8) | oct) >>> 0;
  }
  return num;
}

function uint32ToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

export interface SubnetInfo {
  cidrNotation: string;
  ipAddress: string;
  prefix: number;
  subnetMask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  totalHosts: number;
  usableHosts: number;
  ipClass: string;
}

export function calculateSubnetCidr(ipInput: string, prefixInput: number): SubnetInfo {
  const prefix = Math.round(prefixInput);
  if (!Number.isFinite(prefix) || prefix < 0 || prefix > 32) {
    throw new Error('Prefix CIDR ต้องอยู่ระหว่าง 0 ถึง 32');
  }
  const ipNum = ipToUint32(ipInput);
  const maskNum = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardNum = (~maskNum) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | wildcardNum) >>> 0;
  const totalHosts = 2 ** (32 - prefix);
  const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalHosts - 2);

  const firstOctet = (ipNum >>> 24) & 255;
  let ipClass = 'Class E (Experimental)';
  if (firstOctet < 128) ipClass = 'Class A';
  else if (firstOctet < 192) ipClass = 'Class B';
  else if (firstOctet < 224) ipClass = 'Class C';
  else if (firstOctet < 240) ipClass = 'Class D (Multicast)';

  return {
    cidrNotation: `${uint32ToIp(networkNum)}/${prefix}`,
    ipAddress: uint32ToIp(ipNum),
    prefix,
    subnetMask: uint32ToIp(maskNum),
    wildcardMask: uint32ToIp(wildcardNum),
    networkAddress: uint32ToIp(networkNum),
    broadcastAddress: uint32ToIp(broadcastNum),
    firstUsableHost: prefix >= 31 ? uint32ToIp(networkNum) : uint32ToIp((networkNum + 1) >>> 0),
    lastUsableHost: prefix >= 31 ? uint32ToIp(broadcastNum) : uint32ToIp((broadcastNum - 1) >>> 0),
    totalHosts,
    usableHosts,
    ipClass,
  };
}

export function jsonToTypeScriptInterfaces(jsonText: string, rootName = 'RootObject'): string {
  const parsed = JSON.parse(jsonText) as unknown;
  const interfaces = new Map<string, string>();

  const toPascal = (raw: string) =>
    raw
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase())
      .replace(/^[a-z]/, (c) => c.toUpperCase()) || 'Item';

  const inferType = (val: unknown, suggestedName: string): string => {
    if (val === null) return 'null';
    if (typeof val === 'string') return 'string';
    if (typeof val === 'number') return 'number';
    if (typeof val === 'boolean') return 'boolean';
    if (Array.isArray(val)) {
      if (val.length === 0) return 'unknown[]';
      const itemTypes = Array.from(new Set(val.map((item) => inferType(item, `${suggestedName}Item`))));
      return itemTypes.length === 1 ? `${itemTypes[0]}[]` : `(${itemTypes.join(' | ')})[]`;
    }
    if (typeof val === 'object') {
      const ifaceName = toPascal(suggestedName);
      const entries = Object.entries(val as Record<string, unknown>);
      const lines = entries.map(([k, v]) => {
        const safeKey = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k);
        return `  ${safeKey}: ${inferType(v, toPascal(k))};`;
      });
      interfaces.set(ifaceName, `export interface ${ifaceName} {\n${lines.join('\n')}\n}`);
      return ifaceName;
    }
    return 'unknown';
  };

  if (Array.isArray(parsed)) {
    const firstObj = parsed.find((x) => x && typeof x === 'object' && !Array.isArray(x));
    if (firstObj) {
      inferType(firstObj, rootName);
      return `${Array.from(interfaces.values()).join('\n\n')}\n\nexport type ${rootName}List = ${toPascal(rootName)}[];`;
    }
    return `export type ${rootName} = ${inferType(parsed, rootName)};`;
  }

  if (parsed && typeof parsed === 'object') {
    inferType(parsed, rootName);
    return Array.from(interfaces.values()).join('\n\n');
  }

  return `export type ${rootName} = ${typeof parsed};`;
}

export function minifyCode(code: string, type: 'html' | 'css'): string {
  if (type === 'css') {
    return code
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,>+~])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
  }
  return code
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function describeCronField(field: string, unitLabel: string, mapNames?: Record<string, string>): string {
  if (field === '*') return `ทุก${unitLabel}`;
  if (field.startsWith('*/')) return `ทุก ๆ ${field.slice(2)} ${unitLabel}`;
  if (mapNames) {
    const translated = field
      .split(',')
      .map((part) => mapNames[part] ?? part)
      .join(', ');
    return `${unitLabel} ${translated}`;
  }
  return `${unitLabel} ${field}`;
}

function matchesCronPart(part: string, value: number, min: number, max: number): boolean {
  if (part === '*') return true;
  if (part.startsWith('*/')) {
    const step = Number(part.slice(2));
    return Number.isInteger(step) && step > 0 && (value - min) % step === 0;
  }
  return part.split(',').some((token) => {
    if (token.includes('-')) {
      const [s, e] = token.split('-').map(Number);
      return Number.isFinite(s) && Number.isFinite(e) && value >= s && value <= e && value >= min && value <= max;
    }
    return Number(token) === value;
  });
}

export function explainCronExpression(
  expr: string,
  fromDate = new Date(),
): { summaryThai: string; breakdown: string[]; nextRuns: string[] } {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    throw new Error('Cron Expression มาตรฐานต้องมี 5 ส่วนคั่นด้วยช่องว่าง (นาที ชั่วโมง วันที่ เดือน วันในสัปดาห์)');
  }
  const [minP, hourP, domP, monP, dowP] = parts;
  const dowNames: Record<string, string> = {
    '0': 'อาทิตย์', '1': 'จันทร์', '2': 'อังคาร', '3': 'พุธ', '4': 'พฤหัสบดี', '5': 'ศุกร์', '6': 'เสาร์', '7': 'อาทิตย์',
  };

  let summaryThai = 'ทำงาน';
  if (minP === '0' && hourP === '*') {
    summaryThai = 'ทำงานทุกต้นชั่วโมง (นาทีที่ 00)';
  } else if (minP.startsWith('*/') && hourP === '*' && domP === '*' && monP === '*' && dowP === '*') {
    summaryThai = `ทำงานทุก ๆ ${minP.slice(2)} นาที`;
  } else if (/^\d+$/.test(minP) && /^\d+$/.test(hourP) && domP === '*' && monP === '*' && dowP === '*') {
    summaryThai = `ทำงานทุกวัน เวลา ${hourP.padStart(2, '0')}:${minP.padStart(2, '0')} น.`;
  } else {
    summaryThai = [
      describeCronField(minP, 'นาที'),
      describeCronField(hourP, 'ชั่วโมง'),
      domP !== '*' ? describeCronField(domP, 'วันที่') : '',
      monP !== '*' ? describeCronField(monP, 'เดือน') : '',
      dowP !== '*' ? describeCronField(dowP, 'วัน', dowNames) : '',
    ]
      .filter(Boolean)
      .join(' · ');
  }

  const breakdown = [
    `นาที (0-59): ${describeCronField(minP, 'นาที')}`,
    `ชั่วโมง (0-23): ${describeCronField(hourP, 'ชั่วโมง')}`,
    `วันที่ของเดือน (1-31): ${describeCronField(domP, 'วันที่')}`,
    `เดือน (1-12): ${describeCronField(monP, 'เดือน')}`,
    `วันในสัปดาห์ (0-6): ${describeCronField(dowP, 'วัน', dowNames)}`,
  ];

  // Compute next 5 matching minutes (capped search at 35 days = 50,400 minutes)
  const nextRuns: string[] = [];
  const cursor = new Date(fromDate.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  for (let i = 0; i < 50400 && nextRuns.length < 5; i++) {
    const m = cursor.getMinutes();
    const h = cursor.getHours();
    const dom = cursor.getDate();
    const mon = cursor.getMonth() + 1;
    const dow = cursor.getDay();
    if (
      matchesCronPart(minP, m, 0, 59) &&
      matchesCronPart(hourP, h, 0, 23) &&
      matchesCronPart(domP, dom, 1, 31) &&
      matchesCronPart(monP, mon, 1, 12) &&
      matchesCronPart(dowP, dow, 0, 7)
    ) {
      nextRuns.push(cursor.toISOString().replace('T', ' ').slice(0, 16) + ' (Local/UTC Ref)');
    }
    cursor.setMinutes(cursor.getMinutes() + 1);
  }

  return { summaryThai, breakdown, nextRuns };
}
