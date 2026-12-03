import test from 'node:test';
import assert from 'node:assert/strict';
import { crc16Ccitt, generatePromptPayPayload } from './promptpay';

test('crc16Ccitt matches standard EMVCo check vector', () => {
  assert.equal(crc16Ccitt('123456789'), '29B1');
});

test('generatePromptPayPayload creates valid mobile payload with and without amount', () => {
  const staticQr = generatePromptPayPayload({ target: '081-234-5678' });
  assert.equal(staticQr.targetType, 'mobile');
  assert.ok(staticQr.payload.includes('0066812345678'));
  assert.ok(staticQr.payload.startsWith('000201010211'));
  assert.equal(staticQr.payload.length, staticQr.payload.slice(0, -4).length + 4);

  const dynamicQr = generatePromptPayPayload({ target: '0812345678', amount: 150.5 });
  assert.ok(dynamicQr.payload.startsWith('000201010212'));
  assert.ok(dynamicQr.payload.includes('5406150.50'));
});

test('generatePromptPayPayload handles 13-digit National ID and invalid inputs', () => {
  const idQr = generatePromptPayPayload({ target: '1-2345-67890-12-3' });
  assert.equal(idQr.targetType, 'national_id');
  assert.ok(idQr.payload.includes('02131234567890123'));

  assert.throws(() => generatePromptPayPayload({ target: '12345' }));
  assert.throws(() => generatePromptPayPayload({ target: '0812345678', amount: -10 }));
});
