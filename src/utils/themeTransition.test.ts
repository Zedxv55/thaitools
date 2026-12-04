import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateMaxCircleRadius,
  getNextTheme,
  getThemeColorMetaContent,
} from './themeTransition';

test('calculateMaxCircleRadius computes exact distance to farthest corner', () => {
  // Top-right corner on 1440x900 should reach bottom-left corner
  const r1 = calculateMaxCircleRadius(1400, 28, 1440, 900);
  assert.ok(Math.abs(r1 - Math.hypot(1400, 872)) < 0.001);

  // Center of 800x600 viewport -> distance to any corner = 500
  const r2 = calculateMaxCircleRadius(400, 300, 800, 600);
  assert.equal(r2, 500);

  // Origin outside viewport is clamped safely
  const r3 = calculateMaxCircleRadius(-50, 2000, 375, 812);
  assert.equal(r3, Math.hypot(375, 812));
});

test('getNextTheme and getThemeColorMetaContent return valid theme values', () => {
  assert.equal(getNextTheme('light'), 'dark');
  assert.equal(getNextTheme('dark'), 'light');
  assert.equal(getThemeColorMetaContent('light'), '#0d9488');
  assert.equal(getThemeColorMetaContent('dark'), '#020617');
});
