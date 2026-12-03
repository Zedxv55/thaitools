import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeText,
  cleanText,
  encodeBase64Utf8,
  decodeBase64Utf8,
  formatAndValidateJson,
  parsePageRange,
} from './textUtils';

test('analyzeText segments Thai words properly', () => {
  const stats = analyzeText('สวัสดีครับ ทดสอบระบบ');
  assert.ok(stats.words >= 3);
  assert.equal(stats.lines, 1);
});

test('cleanText removes extra spaces and blank lines', () => {
  const cleaned = cleanText('  hello   world \n\n  foo  ', {
    collapseSpaces: true,
    removeBlankLines: true,
    trimLines: true,
    caseMode: 'title',
  });
  assert.equal(cleaned, 'Hello World\nFoo');
});

test('Base64 UTF-8 handles Thai characters safely', () => {
  const orig = 'สวัสดีประเทศไทย 2026 🚀';
  const encoded = encodeBase64Utf8(orig);
  assert.equal(decodeBase64Utf8(encoded), orig);
});

test('formatAndValidateJson detects errors and formats valid JSON', () => {
  const ok = formatAndValidateJson('{"a":1,"b":2}', 2);
  assert.equal(ok.valid, true);
  assert.ok(ok.formatted?.includes('\n'));

  const bad = formatAndValidateJson('{\n  "a": 1,\n}', 2);
  assert.equal(bad.valid, false);
  assert.ok(bad.errorMessage?.includes('JSON'));
});

test('parsePageRange validates and expands ranges', () => {
  assert.deepEqual(parsePageRange('1-3, 5', 6), [0, 1, 2, 4]);
  assert.throws(() => parsePageRange('4-2', 6));
  assert.throws(() => parsePageRange('1, 9', 6));
});
