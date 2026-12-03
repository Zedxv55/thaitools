export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface PaletteSwatch {
  hex: string;
  r: number;
  g: number;
  b: number;
  hsl: HslColor;
  percent: number;
}

export interface GridSliceRect {
  index: number;
  row: number;
  col: number;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  filenameSuffix: string;
}

export interface SocialPreset {
  id: string;
  label: string;
  platform: string;
  width: number;
  height: number;
  note: string;
}

export const SOCIAL_IMAGE_PRESETS: SocialPreset[] = [
  {
    id: 'fb-cover',
    label: 'Facebook Cover Page (820×312)',
    platform: 'Facebook',
    width: 820,
    height: 312,
    note: 'ขนาดแนะนำสำหรับปกเพจ Facebook แสดงผลคมชัดทั้งคอมและมือถือ',
  },
  {
    id: 'fb-og',
    label: 'Facebook / OG Share Link (1200×630)',
    platform: 'Facebook / Web',
    width: 1200,
    height: 630,
    note: 'สัดส่วน 1.91:1 มาตรฐานภาพแชร์ลิงก์บน Facebook, LINE และ X',
  },
  {
    id: 'yt-thumb',
    label: 'YouTube Thumbnail (1280×720)',
    platform: 'YouTube',
    width: 1280,
    height: 720,
    note: 'ขนาด 16:9 มาตรฐานภาพปกวิดีโอ YouTube',
  },
  {
    id: 'ig-square',
    label: 'Instagram Post สี่เหลี่ยม (1080×1080)',
    platform: 'Instagram',
    width: 1080,
    height: 1080,
    note: 'สัดส่วน 1:1 สำหรับโพสต์ Instagram และรูปสินค้า Shopee/Lazada',
  },
  {
    id: 'ig-portrait',
    label: 'Instagram Portrait 4:5 (1080×1350)',
    platform: 'Instagram',
    width: 1080,
    height: 1350,
    note: 'กินพื้นที่หน้าจอมือถือบนฟีด Instagram มากที่สุด',
  },
  {
    id: 'story-vertical',
    label: 'IG Story / TikTok / Reels (1080×1920)',
    platform: 'Story / TikTok',
    width: 1080,
    height: 1920,
    note: 'สัดส่วน 9:16 เต็มหน้าจอมือถือแนวตั้ง',
  },
  {
    id: 'line-rich-large',
    label: 'LINE Rich Menu ขนาดใหญ่ (2500×1686)',
    platform: 'LINE OA',
    width: 2500,
    height: 1686,
    note: 'เมนูริชเมนูแบบ 2 แถวสำหรับ LINE Official Account',
  },
  {
    id: 'line-rich-compact',
    label: 'LINE Rich Menu ขนาดเล็ก (2500×843)',
    platform: 'LINE OA',
    width: 2500,
    height: 843,
    note: 'เมนูริชเมนูแบบ 1 แถวสำหรับ LINE Official Account',
  },
  {
    id: 'x-header',
    label: 'X (Twitter) Header Banner (1500×500)',
    platform: 'X',
    width: 1500,
    height: 500,
    note: 'แบนเนอร์ปกโปรไฟล์ X อัตราส่วน 3:1',
  },
];

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0').toUpperCase())
      .join('')
  );
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = Math.max(0, Math.min(255, r)) / 255;
  const gn = Math.max(0, Math.min(255, g)) / 255;
  const bn = Math.max(0, Math.min(255, b)) / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function extractDominantColors(
  rgbaPixels: Uint8ClampedArray | number[],
  maxColors = 6,
): PaletteSwatch[] {
  const buckets = new Map<
    string,
    { rSum: number; gSum: number; bSum: number; count: number }
  >();
  let totalVisible = 0;

  // Step 4 bytes per pixel; sample every pixel unless array is huge
  const pixelCount = Math.floor(rgbaPixels.length / 4);
  const step = pixelCount > 120_000 ? Math.floor(pixelCount / 60_000) : 1;

  for (let i = 0; i < pixelCount; i += step) {
    const idx = i * 4;
    const r = rgbaPixels[idx];
    const g = rgbaPixels[idx + 1];
    const b = rgbaPixels[idx + 2];
    const a = rgbaPixels[idx + 3];
    if (a < 32) continue;
    totalVisible += 1;
    // Quantize into 16-step bins (0..15)
    const rq = r >> 4;
    const gq = g >> 4;
    const bq = b >> 4;
    const key = `${rq}-${gq}-${bq}`;
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.rSum += r;
      bucket.gSum += g;
      bucket.bSum += b;
      bucket.count += 1;
    } else {
      buckets.set(key, { rSum: r, gSum: g, bSum: b, count: 1 });
    }
  }

  if (totalVisible === 0) return [];

  const sorted = Array.from(buckets.values())
    .map((b) => ({
      r: Math.round(b.rSum / b.count),
      g: Math.round(b.gSum / b.count),
      b: Math.round(b.bSum / b.count),
      count: b.count,
    }))
    .sort((a, b) => b.count - a.count);

  const selected: Array<{ r: number; g: number; b: number; count: number }> = [];
  const minDistSq = 36 * 36;

  for (const item of sorted) {
    const tooClose = selected.some((s) => {
      const dr = s.r - item.r;
      const dg = s.g - item.g;
      const db = s.b - item.b;
      return dr * dr + dg * dg + db * db < minDistSq;
    });
    if (!tooClose) {
      selected.push(item);
      if (selected.length >= maxColors) break;
    }
  }

  // Fallback if all colors are very close shades
  if (selected.length < maxColors) {
    for (const item of sorted) {
      if (!selected.includes(item)) {
        selected.push(item);
        if (selected.length >= maxColors) break;
      }
    }
  }

  return selected.map((c) => ({
    hex: rgbToHex(c.r, c.g, c.b),
    r: c.r,
    g: c.g,
    b: c.b,
    hsl: rgbToHsl(c.r, c.g, c.b),
    percent: Math.round((c.count / totalVisible) * 1000) / 10,
  }));
}

export function computeGridSlices(
  imageWidth: number,
  imageHeight: number,
  cols: number,
  rows: number,
  squareCrop = true,
): GridSliceRect[] {
  if (imageWidth <= 0 || imageHeight <= 0 || cols <= 0 || rows <= 0) {
    return [];
  }

  let baseX = 0;
  let baseY = 0;
  let usableW = imageWidth;
  let usableH = imageHeight;

  if (squareCrop) {
    const targetAspect = cols / rows;
    const currentAspect = imageWidth / imageHeight;
    if (currentAspect > targetAspect) {
      usableW = Math.floor(imageHeight * targetAspect);
      baseX = Math.floor((imageWidth - usableW) / 2);
    } else if (currentAspect < targetAspect) {
      usableH = Math.floor(imageWidth / targetAspect);
      baseY = Math.floor((imageHeight - usableH) / 2);
    }
  }

  const tileW = Math.floor(usableW / cols);
  const tileH = Math.floor(usableH / rows);
  const slices: GridSliceRect[] = [];
  let index = 1;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      slices.push({
        index,
        row: r + 1,
        col: c + 1,
        sx: baseX + c * tileW,
        sy: baseY + r * tileH,
        sw: c === cols - 1 ? usableW - c * tileW : tileW,
        sh: r === rows - 1 ? usableH - r * tileH : tileH,
        filenameSuffix: `r${r + 1}_c${c + 1}`,
      });
      index++;
    }
  }

  return slices;
}

export const DEFAULT_ASCII_CHARSET = '@%#*+=-:. ';

export function pixelsToAscii(
  rgbaPixels: Uint8ClampedArray | number[],
  width: number,
  height: number,
  charset = DEFAULT_ASCII_CHARSET,
  invert = false,
): string {
  if (width <= 0 || height <= 0 || charset.length === 0) return '';
  const chars = invert ? charset.split('').reverse().join('') : charset;
  const lines: string[] = [];

  for (let y = 0; y < height; y++) {
    let row = '';
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = rgbaPixels[idx] ?? 255;
      const g = rgbaPixels[idx + 1] ?? 255;
      const b = rgbaPixels[idx + 2] ?? 255;
      const a = rgbaPixels[idx + 3] ?? 255;
      if (a < 16) {
        row += chars[chars.length - 1];
        continue;
      }
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      const charIdx = Math.min(
        chars.length - 1,
        Math.max(0, Math.floor((lum / 255) * (chars.length - 1))),
      );
      row += chars[charIdx];
    }
    lines.push(row);
  }

  return lines.join('\n');
}

export function calculateDpiAndPrintSize(params: {
  widthPx: number;
  heightPx: number;
  dpi: number;
}): {
  widthInches: number;
  heightInches: number;
  widthCm: number;
  heightCm: number;
  megapixels: number;
  qualityTier: 'excellent' | 'good' | 'fair' | 'low';
  qualityLabel: string;
} {
  const safeW = Math.max(0, params.widthPx);
  const safeH = Math.max(0, params.heightPx);
  const safeDpi = Math.max(1, params.dpi);

  const widthInches = Math.round((safeW / safeDpi) * 100) / 100;
  const heightInches = Math.round((safeH / safeDpi) * 100) / 100;
  const widthCm = Math.round(widthInches * 2.54 * 100) / 100;
  const heightCm = Math.round(heightInches * 2.54 * 100) / 100;
  const megapixels = Math.round(((safeW * safeH) / 1_000_000) * 100) / 100;

  let qualityTier: 'excellent' | 'good' | 'fair' | 'low';
  let qualityLabel: string;
  if (safeDpi >= 300) {
    qualityTier = 'excellent';
    qualityLabel = 'คมชัดระดับงานพิมพ์สิ่งพิมพ์/รูปถ่าย (300+ DPI)';
  } else if (safeDpi >= 150) {
    qualityTier = 'good';
    qualityLabel = 'คมชัดดีสำหรับโปสเตอร์ โบรชัวร์ และเอกสารทั่วไป (150–299 DPI)';
  } else if (safeDpi >= 72) {
    qualityTier = 'fair';
    qualityLabel = 'เหมาะสำหรับดูระยะไกล (ป้ายไวนิล/บิลบอร์ด) หรือหน้าจอ (72–149 DPI)';
  } else {
    qualityTier = 'low';
    qualityLabel = 'ความละเอียดต่ำ (<72 DPI) อาจแตกเมื่อพิมพ์ใกล้ตา';
  }

  return {
    widthInches,
    heightInches,
    widthCm,
    heightCm,
    megapixels,
    qualityTier,
    qualityLabel,
  };
}

export function calculateRequiredPixelsForPrint(
  widthCm: number,
  heightCm: number,
  dpi: number,
): { widthPx: number; heightPx: number; megapixels: number } {
  const wIn = Math.max(0, widthCm) / 2.54;
  const hIn = Math.max(0, heightCm) / 2.54;
  const safeDpi = Math.max(1, dpi);
  const widthPx = Math.round(wIn * safeDpi);
  const heightPx = Math.round(hIn * safeDpi);
  const megapixels = Math.round(((widthPx * heightPx) / 1_000_000) * 100) / 100;
  return { widthPx, heightPx, megapixels };
}

export function computeCoverCropRect(
  srcW: number,
  srcH: number,
  targetW: number,
  targetH: number,
  offsetXRatio = 0,
  offsetYRatio = 0,
): { sx: number; sy: number; sw: number; sh: number } {
  if (srcW <= 0 || srcH <= 0 || targetW <= 0 || targetH <= 0) {
    return { sx: 0, sy: 0, sw: Math.max(0, srcW), sh: Math.max(0, srcH) };
  }
  const srcRatio = srcW / srcH;
  const targetRatio = targetW / targetH;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > targetRatio) {
    sw = srcH * targetRatio;
  } else {
    sh = srcW / targetRatio;
  }
  const clampedX = Math.max(-1, Math.min(1, offsetXRatio));
  const clampedY = Math.max(-1, Math.min(1, offsetYRatio));
  const maxOffsetX = srcW - sw;
  const maxOffsetY = srcH - sh;
  const sx = Math.round((maxOffsetX * (clampedX + 1)) / 2);
  const sy = Math.round((maxOffsetY * (clampedY + 1)) / 2);
  return {
    sx,
    sy,
    sw: Math.round(sw),
    sh: Math.round(sh),
  };
}

/**
 * Encode raw interleaved float samples (-1..1) into a standard RIFF WAVE PCM 16-bit buffer.
 */
export function encodeWavPcm16(
  samples: Float32Array | number[],
  sampleRate: number,
  numChannels = 1,
): Uint8Array {
  const safeRate = Math.max(8000, Math.round(sampleRate));
  const channels = Math.max(1, Math.min(2, Math.round(numChannels)));
  const dataByteLength = samples.length * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = 1 (PCM)
  view.setUint16(22, channels, true);
  view.setUint32(24, safeRate, true);
  view.setUint32(28, safeRate * channels * 2, true); // ByteRate
  view.setUint16(32, channels * 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeString(36, 'data');
  view.setUint32(40, dataByteLength, true);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    const int16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
    view.setInt16(offset, int16, true);
    offset += 2;
  }

  return new Uint8Array(buffer);
}
