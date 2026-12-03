import test from 'node:test';
import assert from 'node:assert/strict';
import { searchTools } from './search';

const MOCK_TOOLS = [
  {
    id: '1',
    slug: 'qr-code-promptpay',
    title: 'สร้าง QR Code & PromptPay',
    titleEn: 'QR Code & PromptPay Generator',
    description: 'สร้างคิวอาร์โค้ดรับเงินพร้อมเพย์และลิงก์',
    keywords: ['promptpay', 'qrcode', 'พร้อมเพย์', 'จ่ายเงิน'],
    category: 'general',
  },
  {
    id: '2',
    slug: 'vat-discount-calculator',
    title: 'คำนวณ VAT 7% และส่วนลด',
    titleEn: 'VAT & Discount Calculator',
    description: 'คิดภาษีมูลค่าเพิ่มและส่วนลด',
    keywords: ['vat', 'ภาษี', 'ส่วนลด'],
    category: 'calculator',
  },
];

test('searchTools finds exact and fuzzy matches across Thai and English', () => {
  assert.equal(searchTools(MOCK_TOOLS, 'พร้อมเพย์').length, 1);
  assert.equal(searchTools(MOCK_TOOLS, 'promtpay').length, 1); // minor typo tolerance
  assert.equal(searchTools(MOCK_TOOLS, '  VAT  ').length, 1);
  assert.equal(searchTools(MOCK_TOOLS, '', 'calculator').length, 1);
});
