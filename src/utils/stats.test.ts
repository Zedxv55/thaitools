import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { CATEGORIES } from '../data/categories';
import { CATEGORY_TOOL_COUNTS, getNewestTools, isToolNew, TOOL_COUNT } from '../data/stats';
import { TOOLS_REGISTRY } from '../data/toolsRegistry';

test('stats match TOOLS_REGISTRY and sum of categories', () => {
  assert.equal(TOOL_COUNT, TOOLS_REGISTRY.length);
  const sum = Object.values(CATEGORY_TOOL_COUNTS).reduce((acc, n) => acc + n, 0);
  assert.equal(sum, TOOL_COUNT);
  for (const cat of CATEGORIES) {
    assert.ok(typeof CATEGORY_TOOL_COUNTS[cat.id] === 'number');
  }
});

test('isToolNew detects dates within 30 days accurately', () => {
  const ref = new Date('2026-12-03T10:00:00Z');
  assert.equal(isToolNew('2026-12-03', ref), true);
  assert.equal(isToolNew('2026-11-03', ref), true);
  assert.equal(isToolNew('2026-11-02', ref), false);
  assert.equal(isToolNew('bad-date', ref), false);
  assert.equal(isToolNew(undefined, ref), false);
  assert.ok(Array.isArray(getNewestTools(6, ref)));
});

test('prerendered dist/index.html reflects live TOOL_COUNT and brand meta when built', () => {
  const distIndexPath = path.resolve(process.cwd(), 'dist/index.html');
  if (!fs.existsSync(distIndexPath)) {
    return;
  }
  const html = fs.readFileSync(distIndexPath, 'utf8');
  assert.ok(
    html.includes(`<title>ThaiTools – ศูนย์รวม ${TOOL_COUNT} เครื่องมือออนไลน์ฟรีภาษาไทย 100% ในเบราว์เซอร์</title>`),
    'dist/index.html <title> must contain current TOOL_COUNT',
  );
  assert.ok(html.includes(`${TOOL_COUNT} เครื่องมือ`), 'dist/index.html body/meta must include TOOL_COUNT');
  assert.ok(html.includes('/favicon.svg'), 'dist/index.html must link favicon.svg');
  assert.ok(html.includes('/favicon.ico'), 'dist/index.html must link favicon.ico');
  assert.ok(html.includes('/favicon-32.png'), 'dist/index.html must link favicon-32.png');
  assert.ok(html.includes('/favicon-16.png'), 'dist/index.html must link favicon-16.png');
  assert.ok(html.includes('/apple-touch-icon.png'), 'dist/index.html must link apple-touch-icon.png');
  assert.ok(html.includes('/og-image.png'), 'dist/index.html must include og-image.png');
  assert.ok(html.includes('manifest.webmanifest'), 'dist/index.html must link manifest.webmanifest');
  assert.ok(html.includes('"@type":"Organization"'), 'dist/index.html must include Organization JSON-LD');
});
