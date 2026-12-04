import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LOCK_PATH = path.join(__dirname, 'brand.lock.json');

function readPngDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  const pngSig = '89504e470d0a1a0a';
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== pngSig) {
    throw new Error(`ไฟล์ไม่ใช่ PNG ที่ถูกต้อง: ${filePath}`);
  }
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  return { width, height };
}

function main() {
  if (!fs.existsSync(LOCK_PATH)) {
    console.error('❌ ไฟล์แบรนด์ถูกแก้ไข: ไม่พบ scripts/brand.lock.json');
    process.exit(1);
  }

  const lock = JSON.parse(fs.readFileSync(LOCK_PATH, 'utf8'));

  for (const [relPath, expectedSha] of Object.entries(lock.trimmedSvgSha256 ?? {})) {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      console.error(`❌ ไฟล์แบรนด์ถูกแก้ไข: ไม่พบไฟล์ต้นฉบับ ${relPath}`);
      process.exit(1);
    }
    const trimmed = fs.readFileSync(absPath, 'utf8').trim();
    const actualSha = crypto.createHash('sha256').update(trimmed).digest('hex');
    if (actualSha !== expectedSha) {
      console.error(
        `❌ ไฟล์แบรนด์ถูกแก้ไข: SHA-256 ของ ${relPath} ไม่ตรงกับ brand.lock.json\n  คาดหวัง: ${expectedSha}\n  พบจริง:  ${actualSha}`,
      );
      process.exit(1);
    }
  }

  for (const [relPath, expected] of Object.entries(lock.expectedDimensions ?? {})) {
    const absPath = path.join(ROOT, relPath);
    if (!fs.existsSync(absPath)) {
      console.error(`❌ ไฟล์แบรนด์ถูกแก้ไข: ไม่พบไฟล์ภาพ ${relPath}`);
      process.exit(1);
    }
    const { width, height } = readPngDimensions(absPath);
    if (width !== expected.width || height !== expected.height) {
      console.error(
        `❌ ไฟล์แบรนด์ถูกแก้ไข: ขนาดภาพ ${relPath} ไม่ตรง (${width}×${height} ≠ ${expected.width}×${expected.height})`,
      );
      process.exit(1);
    }
  }

  const extraRequired = [
    'public/logo-dark.svg',
    'public/favicon.svg',
    'public/logo.webp',
    'public/logo-dark.webp',
    'public/favicon.ico',
  ];
  for (const relPath of extraRequired) {
    if (!fs.existsSync(path.join(ROOT, relPath))) {
      console.error(`❌ ไฟล์แบรนด์ถูกแก้ไข: ไม่พบไฟล์ ${relPath}`);
      process.exit(1);
    }
  }

  console.log('✅ ตรวจสอบแฮชไฟล์แบรนด์และขนาดภาพทั้งหมดตรงตาม brand.lock.json');
}

main();
