import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  rgbToHex,
  rgbToHsl,
  extractDominantColors,
  computeGridSlices,
  pixelsToAscii,
  calculateDpiAndPrintSize,
  calculateRequiredPixelsForPrint,
  computeCoverCropRect,
  encodeWavPcm16,
} from './mediaUtils.ts';

describe('mediaUtils', () => {
  it('converts RGB to HEX and HSL accurately', () => {
    assert.equal(rgbToHex(255, 0, 128), '#FF0080');
    assert.equal(rgbToHex(-10, 300, 15), '#00FF0F');
    assert.deepEqual(rgbToHsl(255, 0, 0), { h: 0, s: 100, l: 50 });
    assert.deepEqual(rgbToHsl(0, 255, 0), { h: 120, s: 100, l: 50 });
    assert.deepEqual(rgbToHsl(128, 128, 128), { h: 0, s: 0, l: 50 });
  });

  it('extracts dominant colors and ignores transparent pixels', () => {
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255,
      255, 0, 0, 255,
      255, 0, 0, 255,
      0, 0, 255, 255,
      0, 255, 0, 0, // transparent -> ignored
    ]);
    const palette = extractDominantColors(pixels, 3);
    assert.equal(palette.length, 2);
    assert.equal(palette[0].hex, '#FF0000');
    assert.equal(palette[0].percent, 75);
    assert.equal(palette[1].hex, '#0000FF');
    assert.equal(palette[1].percent, 25);
  });

  it('computes IG grid slices with optional square aspect crop', () => {
    const slices3x3 = computeGridSlices(1200, 900, 3, 3, true);
    assert.equal(slices3x3.length, 9);
    assert.equal(slices3x3[0].sx, 150);
    assert.equal(slices3x3[0].sw, 300);
    assert.equal(slices3x3[0].sh, 300);
    assert.equal(slices3x3[8].filenameSuffix, 'r3_c3');

    const slices3x1 = computeGridSlices(900, 900, 3, 1, true);
    assert.equal(slices3x1.length, 3);
    assert.equal(slices3x1[0].sw, 300);
    assert.equal(slices3x1[0].sh, 300);
  });

  it('renders ASCII art from RGBA pixels', () => {
    const pixels = new Uint8ClampedArray([
      0, 0, 0, 255,
      255, 255, 255, 255,
      128, 128, 128, 255,
      255, 255, 255, 0,
    ]);
    const ascii = pixelsToAscii(pixels, 2, 2, '@.', false);
    assert.equal(ascii, '@.\n@.');
    const inverted = pixelsToAscii(pixels, 2, 2, '@.', true);
    assert.equal(inverted, '.@\n.@');
  });

  it('calculates DPI print dimensions and required pixels', () => {
    const info = calculateDpiAndPrintSize({ widthPx: 3000, heightPx: 2000, dpi: 300 });
    assert.equal(info.widthInches, 10);
    assert.equal(info.heightInches, 6.67);
    assert.equal(info.widthCm, 25.4);
    assert.equal(info.qualityTier, 'excellent');

    const req = calculateRequiredPixelsForPrint(21, 29.7, 300); // A4 at 300 DPI
    assert.ok(req.widthPx >= 2479 && req.widthPx <= 2482);
    assert.ok(req.heightPx >= 3507 && req.heightPx <= 3509);
  });

  it('computes cover crop rectangle with pan offsets', () => {
    const center = computeCoverCropRect(1600, 900, 1000, 1000, 0, 0);
    assert.deepEqual(center, { sx: 350, sy: 0, sw: 900, sh: 900 });
    const left = computeCoverCropRect(1600, 900, 1000, 1000, -1, 0);
    assert.deepEqual(left, { sx: 0, sy: 0, sw: 900, sh: 900 });
    const right = computeCoverCropRect(1600, 900, 1000, 1000, 1, 0);
    assert.deepEqual(right, { sx: 700, sy: 0, sw: 900, sh: 900 });
  });

  it('encodes valid RIFF WAVE PCM 16-bit audio buffer', () => {
    const samples = new Float32Array([0, 0.5, -0.5, 1, -1]);
    const wav = encodeWavPcm16(samples, 44100, 1);
    assert.equal(wav.length, 44 + samples.length * 2);
    assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
    assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
    assert.equal(String.fromCharCode(wav[36], wav[37], wav[38], wav[39]), 'data');
    const view = new DataView(wav.buffer);
    assert.equal(view.getUint32(24, true), 44100);
    assert.equal(view.getInt16(44, true), 0);
    assert.equal(view.getInt16(50, true), 32767);
    assert.equal(view.getInt16(52, true), -32768);
  });
});
