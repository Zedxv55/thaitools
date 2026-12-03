import test from 'node:test';
import assert from 'node:assert/strict';
import { convertNumberToThaiText } from './thaiNumber';

test('convertNumberToThaiText handles standard Baht and Satang', () => {
  assert.equal(convertNumberToThaiText('123.45').bahtText, 'หนึ่งร้อยยี่สิบสามบาทสี่สิบห้าสตางค์');
  assert.equal(convertNumberToThaiText('0').bahtText, 'ศูนย์บาทถ้วน');
  assert.equal(convertNumberToThaiText('1').bahtText, 'หนึ่งบาทถ้วน');
});

test('convertNumberToThaiText applies เอ็ด and ยี่ rules properly', () => {
  assert.equal(convertNumberToThaiText('11').bahtText, 'สิบเอ็ดบาทถ้วน');
  assert.equal(convertNumberToThaiText('21').bahtText, 'ยี่สิบเอ็ดบาทถ้วน');
  assert.equal(convertNumberToThaiText('101').bahtText, 'หนึ่งร้อยเอ็ดบาทถ้วน');
  assert.equal(convertNumberToThaiText('21.25').bahtText, 'ยี่สิบเอ็ดบาทยี่สิบห้าสตางค์');
  assert.equal(convertNumberToThaiText('0.01').bahtText, 'หนึ่งสตางค์');
});

test('convertNumberToThaiText handles millions and nested millions', () => {
  assert.equal(convertNumberToThaiText('1000000').bahtText, 'หนึ่งล้านบาทถ้วน');
  assert.equal(convertNumberToThaiText('1000001').bahtText, 'หนึ่งล้านเอ็ดบาทถ้วน');
  assert.equal(convertNumberToThaiText('2000000000000').bahtText, 'สองล้านล้านบาทถ้วน');
  assert.equal(convertNumberToThaiText('1,234,567.89').bahtText, 'หนึ่งล้านสองแสนสามหมื่นสี่พันห้าร้อยหกสิบเจ็ดบาทแปดสิบเก้าสตางค์');
});

test('convertNumberToThaiText handles negative numbers and rounding', () => {
  assert.equal(convertNumberToThaiText('-50').bahtText, 'ลบห้าสิบบาทถ้วน');
  assert.equal(convertNumberToThaiText('9.999').bahtText, 'สิบบาทถ้วน');
});
