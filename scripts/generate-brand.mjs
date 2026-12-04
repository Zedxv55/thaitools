import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');

async function renderContainedMark(sharp, markSvgBuf, canvasSize, ratio, outputPath) {
  const innerSize = Math.round(canvasSize * ratio);
  const renderedMark = await sharp(markSvgBuf, { density: 300 })
    .resize(innerSize, innerSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const offset = Math.round((canvasSize - innerSize) / 2);
  await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([{ input: renderedMark, left: offset, top: offset }])
    .png()
    .toFile(outputPath);
}

async function main() {
  let sharp;
  let pngToIco;
  try {
    ({ default: sharp } = await import('sharp'));
    ({ default: pngToIco } = await import('png-to-ico'));
  } catch (err) {
    const required = [
      'logo.png',
      'logo.webp',
      'logo-dark.png',
      'logo-dark.webp',
      'logo-mark.png',
      'favicon.ico',
      'og-image.png',
    ];
    if (required.every((f) => fs.existsSync(path.join(PUBLIC_DIR, f)))) {
      console.warn('⚠️ ข้าม generate-brand (sharp/png-to-ico ไม่พร้อมใช้) และใช้ไฟล์ภาพที่คอมมิตไว้ใน public/');
      return;
    }
    throw err;
  }

  const logoSvgBuf = fs.readFileSync(path.join(PUBLIC_DIR, 'logo.svg'));
  const logoDarkSvgBuf = fs.readFileSync(path.join(PUBLIC_DIR, 'logo-dark.svg'));
  const markSvgBuf = fs.readFileSync(path.join(PUBLIC_DIR, 'logo-mark.svg'));
  const faviconSvgBuf = fs.readFileSync(path.join(PUBLIC_DIR, 'favicon.svg'));

  // 1. Horizontal Light Logo (1200x369 transparent)
  const logoImg = sharp(logoSvgBuf, { density: 180 }).resize({ width: 1200, height: 369, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await logoImg.clone().png().toFile(path.join(PUBLIC_DIR, 'logo.png'));
  await logoImg.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(PUBLIC_DIR, 'logo.webp'));

  // 2. Horizontal Dark Logo (1200x369 transparent)
  const logoDarkImg = sharp(logoDarkSvgBuf, { density: 180 }).resize({ width: 1200, height: 369, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
  await logoDarkImg.clone().png().toFile(path.join(PUBLIC_DIR, 'logo-dark.png'));
  await logoDarkImg.clone().webp({ quality: 92, alphaQuality: 100 }).toFile(path.join(PUBLIC_DIR, 'logo-dark.webp'));

  // 3. Brand Mark (512x512 transparent)
  await sharp(markSvgBuf, { density: 300 })
    .resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(PUBLIC_DIR, 'logo-mark.png'));

  // 4. Favicons from favicon.svg (rounded white square)
  for (const size of [16, 32, 48, 64]) {
    await sharp(faviconSvgBuf, { density: Math.max(144, size * 4) })
      .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(path.join(PUBLIC_DIR, `favicon-${size}.png`));
  }

  // 5. favicon.ico (16, 32, 48 from favicon.svg)
  const icoBuffer = await pngToIco([
    path.join(PUBLIC_DIR, 'favicon-16.png'),
    path.join(PUBLIC_DIR, 'favicon-32.png'),
    path.join(PUBLIC_DIR, 'favicon-48.png'),
  ]);
  fs.writeFileSync(path.join(PUBLIC_DIR, 'favicon.ico'), icoBuffer);

  // 6. PWA & Apple Touch Icons on solid white square canvas
  await renderContainedMark(sharp, markSvgBuf, 180, 0.8, path.join(PUBLIC_DIR, 'apple-touch-icon.png'));
  await renderContainedMark(sharp, markSvgBuf, 192, 0.8, path.join(PUBLIC_DIR, 'icon-192.png'));
  await renderContainedMark(sharp, markSvgBuf, 512, 0.8, path.join(PUBLIC_DIR, 'icon-512.png'));
  await renderContainedMark(sharp, markSvgBuf, 512, 0.6, path.join(PUBLIC_DIR, 'icon-maskable-512.png'));

  // 7. OG Image (1200x630 white background, 900px centered logo.svg)
  const ogLogoWidth = 900;
  const ogLogoHeight = Math.round((ogLogoWidth * 369) / 1200);
  const ogLogoBuf = await sharp(logoSvgBuf, { density: 180 })
    .resize(ogLogoWidth, ogLogoHeight, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 1200,
      height: 630,
      channels: 4,
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    },
  })
    .composite([
      {
        input: ogLogoBuf,
        left: Math.round((1200 - ogLogoWidth) / 2),
        top: Math.round((630 - ogLogoHeight) / 2),
      },
    ])
    .png()
    .toFile(path.join(PUBLIC_DIR, 'og-image.png'));

  console.log('✅ สร้างไฟล์ภาพแบรนด์ทั้งหมดจาก SVG เรียบร้อยแล้ว');
}

main().catch((err) => {
  console.error('❌ สร้างไฟล์ภาพแบรนด์ไม่สำเร็จ:', err);
  process.exit(1);
});
