/**
 * ฟังก์ชันคำนวณและสร้างโค้ดสำหรับงาน SEO / QR / เว็บ (Pure Logic 100%)
 */
import { escapeHtml } from './devUtils';

export interface MetaTagInput {
  title: string;
  description: string;
  keywords?: string;
  canonicalUrl?: string;
  robots?: string;
  ogImage?: string;
  siteName?: string;
}

export function generateMetaTags(input: MetaTagInput): string {
  const title = escapeHtml(input.title.trim());
  const desc = escapeHtml(input.description.trim());
  const lines: string[] = [
    `<title>${title}</title>`,
    `<meta name="description" content="${desc}" />`,
  ];
  if (input.keywords?.trim()) {
    lines.push(`<meta name="keywords" content="${escapeHtml(input.keywords.trim())}" />`);
  }
  if (input.robots?.trim()) {
    lines.push(`<meta name="robots" content="${escapeHtml(input.robots.trim())}" />`);
  }
  if (input.canonicalUrl?.trim()) {
    lines.push(`<link rel="canonical" href="${escapeHtml(input.canonicalUrl.trim())}" />`);
  }
  lines.push(`<meta property="og:type" content="website" />`);
  lines.push(`<meta property="og:title" content="${title}" />`);
  lines.push(`<meta property="og:description" content="${desc}" />`);
  if (input.siteName?.trim()) {
    lines.push(`<meta property="og:site_name" content="${escapeHtml(input.siteName.trim())}" />`);
  }
  if (input.canonicalUrl?.trim()) {
    lines.push(`<meta property="og:url" content="${escapeHtml(input.canonicalUrl.trim())}" />`);
  }
  if (input.ogImage?.trim()) {
    lines.push(`<meta property="og:image" content="${escapeHtml(input.ogImage.trim())}" />`);
    lines.push(`<meta name="twitter:card" content="summary_large_image" />`);
  } else {
    lines.push(`<meta name="twitter:card" content="summary" />`);
  }
  lines.push(`<meta name="twitter:title" content="${title}" />`);
  lines.push(`<meta name="twitter:description" content="${desc}" />`);
  return lines.join('\n');
}

export function generateRobotsTxt(options: {
  allowAll: boolean;
  disallowPaths: string[];
  allowPaths: string[];
  sitemapUrl?: string;
  crawlDelay?: number;
}): string {
  const lines: string[] = ['User-agent: *'];
  if (options.allowAll) {
    for (const p of options.disallowPaths.filter((x) => x.trim())) {
      lines.push(`Disallow: ${p.trim()}`);
    }
    for (const p of options.allowPaths.filter((x) => x.trim())) {
      lines.push(`Allow: ${p.trim()}`);
    }
    if (options.disallowPaths.filter((x) => x.trim()).length === 0 && options.allowPaths.filter((x) => x.trim()).length === 0) {
      lines.push('Allow: /');
    }
  } else {
    lines.push('Disallow: /');
  }
  if (options.crawlDelay && options.crawlDelay > 0) {
    lines.push(`Crawl-delay: ${Math.round(options.crawlDelay)}`);
  }
  if (options.sitemapUrl?.trim()) {
    lines.push('');
    lines.push(`Sitemap: ${options.sitemapUrl.trim()}`);
  }
  return lines.join('\n');
}

export function generateSitemapXml(
  urls: string[],
  options: { changefreq: string; priority: string; lastmod: string },
): string {
  const cleanUrls = Array.from(new Set(urls.map((u) => u.trim()).filter((u) => /^https?:\/\//i.test(u))));
  const entries = cleanUrls.map((loc) => {
    const safeLoc = loc
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `  <url>\n    <loc>${safeLoc}</loc>\n    <lastmod>${options.lastmod}</lastmod>\n    <changefreq>${options.changefreq}</changefreq>\n    <priority>${options.priority}</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join('\n')}\n</urlset>`;
}

export function estimateSerpPixelWidth(text: string, fontSizePx = 20): number {
  let width = 0;
  for (const ch of text) {
    if (/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(ch)) {
      // Thai combining marks have ~0 advance width
      continue;
    }
    if (/[\u0E00-\u0E7F]/.test(ch)) {
      width += fontSizePx * 0.54;
    } else if (/[MW@%#]/.test(ch)) {
      width += fontSizePx * 0.78;
    } else if (/[A-Z]/.test(ch)) {
      width += fontSizePx * 0.62;
    } else if (/[il1|.,:;!'` ]/.test(ch)) {
      width += fontSizePx * 0.28;
    } else {
      width += fontSizePx * 0.5;
    }
  }
  return Math.round(width);
}

export function buildUtmUrl(input: {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}): string {
  const raw = input.baseUrl.trim();
  if (!raw) throw new Error('กรุณากรอก URL ปลายทาง');
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error('รูปแบบ URL ไม่ถูกต้อง (ตัวอย่าง: https://example.com/product)');
  }
  if (input.source.trim()) url.searchParams.set('utm_source', input.source.trim());
  if (input.medium.trim()) url.searchParams.set('utm_medium', input.medium.trim());
  if (input.campaign.trim()) url.searchParams.set('utm_campaign', input.campaign.trim());
  if (input.term?.trim()) url.searchParams.set('utm_term', input.term.trim());
  if (input.content?.trim()) url.searchParams.set('utm_content', input.content.trim());
  return url.toString();
}

export function optimizeSvgCode(svg: string): string {
  return svg
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!DOCTYPE[\s\S]*?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s+(?:xmlns:inkscape|xmlns:sodipodi|inkscape:[a-zA-Z-]+|sodipodi:[a-zA-Z-]+)="[^"]*"/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
}

export function buildChatLink(options: {
  channel: 'line-oa' | 'line-id' | 'whatsapp' | 'email';
  identifier: string;
  message?: string;
  subject?: string;
}): string {
  const id = options.identifier.trim();
  if (!id) throw new Error('กรุณากรอกไอดี เบอร์โทร หรืออีเมล');
  const msg = options.message?.trim() ?? '';

  if (options.channel === 'line-oa') {
    const clean = id.startsWith('@') ? id : `@${id}`;
    return msg
      ? `https://line.me/R/oaMessage/${encodeURIComponent(clean)}/?${encodeURIComponent(msg)}`
      : `https://line.me/R/ti/p/${encodeURIComponent(clean)}`;
  }
  if (options.channel === 'line-id') {
    const clean = id.replace(/^@/, '');
    return `https://line.me/ti/p/~${encodeURIComponent(clean)}`;
  }
  if (options.channel === 'whatsapp') {
    let digits = id.replace(/[^\d+]/g, '');
    if (digits.startsWith('0')) {
      digits = `66${digits.slice(1)}`;
    } else {
      digits = digits.replace(/^\+/, '');
    }
    return msg ? `https://wa.me/${digits}?text=${encodeURIComponent(msg)}` : `https://wa.me/${digits}`;
  }
  const params = new URLSearchParams();
  if (options.subject?.trim()) params.set('subject', options.subject.trim());
  if (msg) params.set('body', msg);
  const qs = params.toString();
  return qs ? `mailto:${id}?${qs}` : `mailto:${id}`;
}

export function buildWifiQrPayload(options: {
  ssid: string;
  password: string;
  encryption: 'WPA' | 'WEP' | 'nopass';
  hidden: boolean;
}): string {
  const esc = (s: string) => s.replace(/([\\;,:"])/g, '\\$1');
  const t = options.encryption;
  const s = esc(options.ssid.trim());
  const p = t === 'nopass' ? '' : esc(options.password);
  return `WIFI:T:${t};S:${s};P:${p};H:${options.hidden ? 'true' : 'false'};;`;
}

export function buildVCardPayload(input: {
  firstName: string;
  lastName: string;
  organization?: string;
  title?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: string;
}): string {
  const fn = `${input.firstName.trim()} ${input.lastName.trim()}`.trim();
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${input.lastName.trim()};${input.firstName.trim()};;;`,
    `FN:${fn || 'Contact'}`,
  ];
  if (input.organization?.trim()) lines.push(`ORG:${input.organization.trim()}`);
  if (input.title?.trim()) lines.push(`TITLE:${input.title.trim()}`);
  if (input.phone?.trim()) lines.push(`TEL;TYPE=CELL:${input.phone.trim()}`);
  if (input.email?.trim()) lines.push(`EMAIL:${input.email.trim()}`);
  if (input.website?.trim()) lines.push(`URL:${input.website.trim()}`);
  if (input.address?.trim()) lines.push(`ADR;TYPE=WORK:;;${input.address.trim()};;;;`);
  lines.push('END:VCARD');
  return lines.join('\r\n');
}

/**
 * รวมไฟล์ PNG หลายขนาดให้เป็นไฟล์ ICO มาตรฐาน (รองรับ PNG-in-ICO ตั้งแต่ Windows Vista+)
 */
export function buildIcoFromPngBuffers(images: Array<{ size: number; pngBytes: Uint8Array }>): Uint8Array {
  const count = images.length;
  const headerSize = 6 + count * 16;
  const totalBytes = headerSize + images.reduce((acc, img) => acc + img.pngBytes.length, 0);
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);

  view.setUint16(0, 0, true); // reserved
  view.setUint16(2, 1, true); // type 1 = ICO
  view.setUint16(4, count, true);

  let offset = headerSize;
  images.forEach((img, idx) => {
    const dir = 6 + idx * 16;
    const dim = img.size >= 256 ? 0 : img.size;
    out[dir] = dim;
    out[dir + 1] = dim;
    out[dir + 2] = 0;
    out[dir + 3] = 0;
    view.setUint16(dir + 4, 1, true); // color planes
    view.setUint16(dir + 6, 32, true); // bpp
    view.setUint32(dir + 8, img.pngBytes.length, true);
    view.setUint32(dir + 12, offset, true);
    out.set(img.pngBytes, offset);
    offset += img.pngBytes.length;
  });

  return out;
}
