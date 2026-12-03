import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeIdPhotoGridLayout,
  computeStitchLayout,
  parseImageBase64Input,
  stripJpegExifSegments,
} from './imageDocUtils';

test('stripJpegExifSegments removes APP1 EXIF segment and preserves SOS stream', () => {
  // Construct minimal JPEG: SOI (FF D8) + APP1 (FF E1, len 6, "Exif") + SOF0 (FF C0, len 4, "AB") + SOS (FF DA, "DATA") + EOI (FF D9)
  const sample = new Uint8Array([
    0xff, 0xd8,
    0xff, 0xe1, 0x00, 0x06, 0x45, 0x78, 0x69, 0x66,
    0xff, 0xc0, 0x00, 0x04, 0x41, 0x42,
    0xff, 0xda, 0x12, 0x34, 0xff, 0xd9,
  ]);
  const { cleaned, removedSegments } = stripJpegExifSegments(sample);
  assert.equal(removedSegments, 1);
  assert.equal(cleaned[0], 0xff);
  assert.equal(cleaned[1], 0xd8);
  assert.equal(cleaned[2], 0xff);
  assert.equal(cleaned[3], 0xc0);
  assert.throws(() => stripJpegExifSegments(new Uint8Array([0x89, 0x50, 0x4e, 0x47])));
});

test('computeIdPhotoGridLayout places exact requested items inside A4 bounds', () => {
  const rects = computeIdPhotoGridLayout({
    paperWidth: 2480,
    paperHeight: 3508,
    photoWidth: 472, // ~4 cm at 300 DPI
    photoHeight: 614, // ~5.2 cm at 300 DPI
    gap: 40,
    margin: 120,
    maxCount: 8,
  });
  assert.equal(rects.length, 8);
  for (const r of rects) {
    assert.ok(r.x >= 120);
    assert.ok(r.x + r.width <= 2480 - 120);
    assert.ok(r.y + r.height <= 3508 - 120);
  }
});

test('computeStitchLayout computes vertical and horizontal stitched sizes accurately', () => {
  const v = computeStitchLayout(
    [
      { width: 400, height: 200 },
      { width: 800, height: 400 },
    ],
    'vertical',
    true,
    20,
    10,
  );
  assert.equal(v.canvasWidth, 820);
  assert.equal(v.canvasHeight, 400 + 400 + 20 + 20);
  assert.equal(v.placements[1].y, 10 + 400 + 20);

  const h = computeStitchLayout(
    [
      { width: 300, height: 200 },
      { width: 400, height: 200 },
    ],
    'horizontal',
    false,
    10,
    0,
  );
  assert.equal(h.canvasWidth, 710);
  assert.equal(h.canvasHeight, 200);
});

test('parseImageBase64Input parses data URLs, raw JPEG base64, and rejects invalid text', () => {
  const pngUrl = parseImageBase64Input('data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB');
  assert.equal(pngUrl.mimeType, 'image/png');

  const rawJpg = parseImageBase64Input('/9j/4AAQSkZJRgABAQEASABIAAD/');
  assert.equal(rawJpg.mimeType, 'image/jpeg');
  assert.ok(rawJpg.dataUrl.startsWith('data:image/jpeg;base64,'));

  assert.throws(() => parseImageBase64Input('not valid base64!!'));
});
