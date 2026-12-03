import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBadgeSvgString,
  computeCollageCells,
  computePieAngles,
  parseChartSeriesCsv,
  wrapCanvasLines,
} from './editorStudioUtils';
import {
  bpmToIntervalMs,
  calculateTapBpm,
  clampFrequency,
  extractWaveformPeaks,
  generateNoiseSamples,
} from './audioStudioUtils';

test('computeCollageCells builds symmetric layout inside canvas bounds', () => {
  const cells = computeCollageCells({
    canvasW: 1080,
    canvasH: 1080,
    cols: 2,
    rows: 2,
    gap: 20,
    padding: 30,
  });
  assert.equal(cells.length, 4);
  assert.equal(cells[0].x, 30);
  assert.equal(cells[0].y, 30);
  assert.equal(cells[0].w, 500);
  assert.equal(cells[3].x, 550);
  assert.equal(cells[3].y, 550);
});

test('parseChartSeriesCsv and computePieAngles calculate accurate totals', () => {
  const series = parseChartSeriesCsv('ขายหน้าร้าน, 400\nออนไลน์, 600');
  assert.equal(series.length, 2);
  const slices = computePieAngles(series);
  assert.equal(slices.length, 2);
  assert.equal(slices[0].percent, 40);
  assert.equal(slices[1].percent, 60);
});

test('wrapCanvasLines and buildBadgeSvgString handle Thai strings cleanly', () => {
  const lines = wrapCanvasLines('โปรโมชั่นสุดคุ้มสำหรับลูกค้าทุกท่านวันนี้', 16);
  assert.ok(lines.length >= 2);
  const svg = buildBadgeSvgString({
    topText: 'THAI TOOLS',
    bottomText: 'QUALITY',
    centerText: '100%',
    ringColor: '#0d9488',
    fillColor: '#ffffff',
    textColor: '#0f172a',
  });
  assert.ok(svg.includes('<svg'));
  assert.ok(svg.includes('100%'));
});

test('audioStudioUtils validates frequencies, tap BPM, noise synthesis, and waveform peaks', () => {
  assert.equal(clampFrequency(5), 20);
  assert.equal(clampFrequency(25000), 20000);
  assert.equal(clampFrequency(440), 440);

  const bpm = calculateTapBpm([1000, 1500, 2000, 2500]);
  assert.equal(bpm, 120);
  assert.equal(bpmToIntervalMs(120), 500);

  const pink = generateNoiseSamples('pink', 512, 99);
  assert.equal(pink.length, 512);
  assert.ok(pink.every((v) => v >= -1 && v <= 1));

  const peaks = extractWaveformPeaks([0.2, -0.8, 0.4, -0.1, 0.5, 1.0, 0.0, 0.3], 4);
  assert.equal(peaks.length, 4);
  assert.equal(peaks[2], 1);
});
