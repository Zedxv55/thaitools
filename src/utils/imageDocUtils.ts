/**
 * ฟังก์ชันคำนวณและจัดการไบนารี/เลย์เอาต์สำหรับเครื่องมือเอกสารและรูปภาพ (Pure Logic)
 */

/**
 * ลบ JPEG Metadata Segments (APP1 EXIF/XMP, APP2 ICC optional/keep? ลบ APP1, APP12, APP13, APP14, COM)
 * เพื่อล้างข้อมูล EXIF/GPS/กล้อง ออกจากไฟล์ JPEG แบบไม่บีบอัดภาพซ้ำ
 */
export function stripJpegExifSegments(bytes: Uint8Array): { cleaned: Uint8Array; removedSegments: number } {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    throw new Error('ไฟล์นี้ไม่ใช่โครงสร้าง JPEG มาตรฐาน');
  }

  const chunks: Uint8Array[] = [bytes.slice(0, 2)]; // SOI 0xFFD8
  let offset = 2;
  let removedSegments = 0;

  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      // Entropy-coded scan data until EOI
      chunks.push(bytes.slice(offset));
      break;
    }

    const marker = bytes[offset + 1];
    // Standalone markers (RST0..RST7, SOI, EOI, TEM)
    if (marker === 0xd9) {
      chunks.push(bytes.slice(offset, offset + 2));
      break;
    }
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) {
      chunks.push(bytes.slice(offset, offset + 2));
      offset += 2;
      continue;
    }

    // Start of Scan (SOS): copy rest of stream directly
    if (marker === 0xda) {
      chunks.push(bytes.slice(offset));
      break;
    }

    if (offset + 3 >= bytes.length) {
      chunks.push(bytes.slice(offset));
      break;
    }

    const segLength = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segLength < 2 || offset + 2 + segLength > bytes.length) {
      throw new Error('โครงสร้าง Segment ของไฟล์ JPEG ไม่สมบูรณ์');
    }

    // Strip APP1 (0xE1 EXIF/XMP), APP12 (0xEC), APP13 (0xED IPTC), COM (0xFE)
    const shouldStrip = marker === 0xe1 || marker === 0xec || marker === 0xed || marker === 0xfe;
    if (shouldStrip) {
      removedSegments++;
    } else {
      chunks.push(bytes.slice(offset, offset + 2 + segLength));
    }

    offset += 2 + segLength;
  }

  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const cleaned = new Uint8Array(totalLen);
  let cursor = 0;
  for (const chunk of chunks) {
    cleaned.set(chunk, cursor);
    cursor += chunk.length;
  }

  return { cleaned, removedSegments };
}

export interface GridRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * คำนวณตำแหน่งวางรูปติดบัตรบนกระดาษ A4 (300 DPI: 2480 × 3508 px)
 */
export function computeIdPhotoGridLayout(options: {
  paperWidth: number;
  paperHeight: number;
  photoWidth: number;
  photoHeight: number;
  gap: number;
  margin: number;
  maxCount: number;
}): GridRect[] {
  const { paperWidth, paperHeight, photoWidth, photoHeight, gap, margin, maxCount } = options;
  if (photoWidth <= 0 || photoHeight <= 0 || paperWidth <= margin * 2 || paperHeight <= margin * 2) {
    return [];
  }

  const usableW = paperWidth - margin * 2;
  const usableH = paperHeight - margin * 2;
  const cols = Math.max(1, Math.floor((usableW + gap) / (photoWidth + gap)));
  const rows = Math.max(1, Math.floor((usableH + gap) / (photoHeight + gap)));

  const actualCount = Math.min(maxCount, cols * rows);
  const usedCols = Math.min(cols, actualCount);
  const gridWidth = usedCols * photoWidth + (usedCols - 1) * gap;
  const startX = Math.max(margin, Math.round((paperWidth - gridWidth) / 2));
  const startY = margin;

  const rects: GridRect[] = [];
  for (let i = 0; i < actualCount; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    rects.push({
      x: startX + col * (photoWidth + gap),
      y: startY + row * (photoHeight + gap),
      width: photoWidth,
      height: photoHeight,
    });
  }
  return rects;
}

export interface StitchPlacement {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * คำนวณขนาดผืนผ้าใบและพิกัดของแต่ละภาพเมื่อนำมาต่อกันแนวตั้งหรือแนวนอน
 */
export function computeStitchLayout(
  sizes: Array<{ width: number; height: number }>,
  direction: 'vertical' | 'horizontal',
  matchDimension: boolean,
  gap: number,
  padding: number,
): { canvasWidth: number; canvasHeight: number; placements: StitchPlacement[] } {
  if (sizes.length === 0) {
    return { canvasWidth: 0, canvasHeight: 0, placements: [] };
  }

  const safeGap = Math.max(0, gap);
  const safePad = Math.max(0, padding);

  if (direction === 'vertical') {
    const targetW = matchDimension
      ? Math.max(...sizes.map((s) => s.width))
      : Math.max(...sizes.map((s) => s.width));

    const scaled = sizes.map((s) => {
      if (!matchDimension) return { width: s.width, height: s.height };
      const ratio = targetW / Math.max(1, s.width);
      return { width: targetW, height: Math.max(1, Math.round(s.height * ratio)) };
    });

    const canvasWidth = targetW + safePad * 2;
    const totalInnerH =
      scaled.reduce((sum, s) => sum + s.height, 0) + safeGap * Math.max(0, scaled.length - 1);
    const canvasHeight = totalInnerH + safePad * 2;

    let y = safePad;
    const placements: StitchPlacement[] = scaled.map((s) => {
      const x = safePad + Math.round((targetW - s.width) / 2);
      const rect = { x, y, width: s.width, height: s.height };
      y += s.height + safeGap;
      return rect;
    });

    return { canvasWidth, canvasHeight, placements };
  } else {
    const targetH = Math.max(...sizes.map((s) => s.height));
    const scaled = sizes.map((s) => {
      if (!matchDimension) return { width: s.width, height: s.height };
      const ratio = targetH / Math.max(1, s.height);
      return { width: Math.max(1, Math.round(s.width * ratio)), height: targetH };
    });

    const totalInnerW =
      scaled.reduce((sum, s) => sum + s.width, 0) + safeGap * Math.max(0, scaled.length - 1);
    const canvasWidth = totalInnerW + safePad * 2;
    const canvasHeight = targetH + safePad * 2;

    let x = safePad;
    const placements: StitchPlacement[] = scaled.map((s) => {
      const y = safePad + Math.round((targetH - s.height) / 2);
      const rect = { x, y, width: s.width, height: s.height };
      x += s.width + safeGap;
      return rect;
    });

    return { canvasWidth, canvasHeight, placements };
  }
}

/**
 * แยก Data URL หรือ Base64 ดิบของรูปภาพเพื่อนำไปสร้างไฟล์/พรีวิว
 */
export function parseImageBase64Input(raw: string): { mimeType: string; dataUrl: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error('กรุณาวางสตริง Base64 หรือ Data URL ของรูปภาพ');
  }

  const dataUrlMatch = trimmed.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (dataUrlMatch) {
    const mimeType = dataUrlMatch[1];
    const cleanB64 = dataUrlMatch[2].replace(/\s+/g, '');
    return { mimeType, dataUrl: `data:${mimeType};base64,${cleanB64}` };
  }

  const clean = trimmed.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/=]+$/.test(clean) || clean.length < 16) {
    throw new Error('รูปแบบ Base64 ไม่ถูกต้อง กรุณาตรวจสอบข้อมูลที่นำมาวาง');
  }

  // Detect common signatures from Base64 prefix
  let mimeType = 'image/png';
  if (clean.startsWith('/9j/')) mimeType = 'image/jpeg';
  else if (clean.startsWith('UklGR')) mimeType = 'image/webp';
  else if (clean.startsWith('R0lGOD')) mimeType = 'image/gif';

  return { mimeType, dataUrl: `data:${mimeType};base64,${clean}` };
}
