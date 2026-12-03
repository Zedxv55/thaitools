import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRUSH_AUTO,
  BRUSH_ERASE,
  BRUSH_RESTORE,
  applyBrushStrokeMask,
  compositeBrushMask,
  hexToRgb,
  removeSolidBackgroundBuffer,
  rgbToHex,
  sampleEdgeBackgroundColor,
} from './backgroundRemoval';

function makeGrid(width: number, height: number, fill: [number, number, number, number]): Uint8ClampedArray {
  const buf = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const off = i * 4;
    buf[off] = fill[0];
    buf[off + 1] = fill[1];
    buf[off + 2] = fill[2];
    buf[off + 3] = fill[3];
  }
  return buf;
}

function setPixel(
  buf: Uint8ClampedArray,
  width: number,
  x: number,
  y: number,
  rgba: [number, number, number, number],
) {
  const off = (y * width + x) * 4;
  buf[off] = rgba[0];
  buf[off + 1] = rgba[1];
  buf[off + 2] = rgba[2];
  buf[off + 3] = rgba[3];
}

test('hexToRgb and rgbToHex round-trip cleanly', () => {
  assert.deepEqual(hexToRgb('#0f172a'), { r: 15, g: 23, b: 42 });
  assert.deepEqual(hexToRgb('fff'), { r: 255, g: 255, b: 255 });
  assert.equal(rgbToHex({ r: 15, g: 23, b: 42 }), '#0F172A');
});

test('sampleEdgeBackgroundColor detects dominant edge color', () => {
  const w = 10;
  const h = 10;
  const buf = makeGrid(w, h, [250, 250, 250, 255]);
  // Add one noisy corner pixel
  setPixel(buf, w, 0, 0, [10, 10, 10, 255]);
  const sampled = sampleEdgeBackgroundColor(buf, w, h);
  assert.deepEqual(sampled, { r: 250, g: 250, b: 250 });
});

test('edge-flood mode removes outer solid background while preserving enclosed interior white hole', () => {
  const w = 7;
  const h = 7;
  // White canvas
  const buf = makeGrid(w, h, [255, 255, 255, 255]);
  // Dark ring from (1,1)..(5,5) with a pure white interior center at (3,3)
  for (let y = 1; y <= 5; y++) {
    for (let x = 1; x <= 5; x++) {
      if (x === 1 || x === 5 || y === 1 || y === 5) {
        setPixel(buf, w, x, y, [20, 30, 40, 255]);
      }
    }
  }
  // Keep inner 3x3 (2..4, 2..4) white
  const res = removeSolidBackgroundBuffer(buf, w, h, {
    mode: 'edge-flood',
    tolerance: 15,
    feather: 0,
    defringe: 0,
  });

  // Outer corner (0,0) must become transparent
  assert.equal(res.output[3], 0);
  // Dark ring pixel (1,1) stays opaque
  assert.equal(res.output[(1 * w + 1) * 4 + 3], 255);
  // Enclosed interior white pixel (3,3) MUST remain opaque in edge-flood mode
  assert.equal(res.output[(3 * w + 3) * 4 + 3], 255);
});

test('global-color mode removes matching color even inside enclosed regions', () => {
  const w = 7;
  const h = 7;
  const buf = makeGrid(w, h, [255, 255, 255, 255]);
  for (let y = 1; y <= 5; y++) {
    for (let x = 1; x <= 5; x++) {
      if (x === 1 || x === 5 || y === 1 || y === 5) {
        setPixel(buf, w, x, y, [20, 30, 40, 255]);
      }
    }
  }

  const res = removeSolidBackgroundBuffer(buf, w, h, {
    mode: 'global-color',
    targetColor: { r: 255, g: 255, b: 255 },
    tolerance: 15,
    feather: 0,
    defringe: 0,
  });

  // Enclosed white pixel (3,3) is also removed in global-color mode
  assert.equal(res.output[(3 * w + 3) * 4 + 3], 0);
  // Dark ring remains opaque
  assert.equal(res.output[(1 * w + 1) * 4 + 3], 255);
});

test('defringe suppresses light halo on edge pixels', () => {
  const w = 5;
  const h = 5;
  const buf = makeGrid(w, h, [255, 255, 255, 255]);
  // Semi-light-tinted dark blue foreground edge pixel at (2,2)
  setPixel(buf, w, 2, 2, [190, 200, 210, 255]);
  // Dark core at (3,2)
  setPixel(buf, w, 3, 2, [10, 20, 60, 255]);

  const noDefringe = removeSolidBackgroundBuffer(buf, w, h, {
    mode: 'edge-flood',
    tolerance: 5,
    feather: 0,
    defringe: 0,
  });
  const withDefringe = removeSolidBackgroundBuffer(buf, w, h, {
    mode: 'edge-flood',
    tolerance: 5,
    feather: 0,
    defringe: 90,
  });

  const idx = (2 * w + 2) * 4;
  assert.ok(withDefringe.output[idx] <= noDefringe.output[idx], 'Defringe should reduce white channel halo');
});

test('applyBrushStrokeMask and compositeBrushMask erase and restore accurately', () => {
  const w = 10;
  const h = 10;
  const original = makeGrid(w, h, [120, 60, 30, 255]);
  const processed = makeGrid(w, h, [120, 60, 30, 255]);
  // Simulate pixel (2,2) was auto-erased
  processed[(2 * w + 2) * 4 + 3] = 0;

  let mask: Uint8Array = new Uint8Array(w * h); // BRUSH_AUTO = 0
  assert.equal(mask[0], BRUSH_AUTO);

  // Restore around (2,2)
  mask = applyBrushStrokeMask(mask, w, h, 2, 2, 2, 2, 1.5, 'restore');
  assert.equal(mask[2 * w + 2], BRUSH_RESTORE);

  // Erase around (7,7)
  mask = applyBrushStrokeMask(mask, w, h, 7, 7, 7, 7, 1.5, 'erase');
  assert.equal(mask[7 * w + 7], BRUSH_ERASE);

  const composited = compositeBrushMask(processed, original, mask);
  assert.equal(composited[(2 * w + 2) * 4 + 3], 255);
  assert.equal(composited[(7 * w + 7) * 4 + 3], 0);
  assert.equal(composited[(5 * w + 5) * 4 + 3], 255);
});
