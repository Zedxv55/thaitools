import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSimpleLoanAgreement,
  calculateLegalDeadline,
  calculateThaiCivilInterest,
  calculateThaiStampDuty,
} from './legalUtils';

test('calculateThaiCivilInterest handles statutory 3%, default 5%, and >15% warning', () => {
  const def = calculateThaiCivilInterest({ principalBaht: 100000, annualRatePercent: 5, days: 365 });
  assert.equal(def.interestBaht, 5000);
  assert.equal(def.totalPayableBaht, 105000);
  assert.equal(def.exceedsLegalCap15Pct, false);

  const over = calculateThaiCivilInterest({ principalBaht: 10000, annualRatePercent: 18, days: 30 });
  assert.equal(over.exceedsLegalCap15Pct, true);
});

test('calculateThaiStampDuty enforces unit rounding, caps, and POA flat fees', () => {
  assert.equal(calculateThaiStampDuty('hire-of-work', 2500).stampDutyBaht, 3);
  assert.equal(calculateThaiStampDuty('loan', 3000).stampDutyBaht, 2);
  assert.equal(calculateThaiStampDuty('loan', 50000000).stampDutyBaht, 10000);
  assert.equal(calculateThaiStampDuty('poa-single', 0).stampDutyBaht, 10);
  assert.equal(calculateThaiStampDuty('poa-multi', 0).stampDutyBaht, 30);
});

test('calculateLegalDeadline rolls weekends and 2026 Thai holidays to next business day', () => {
  // 2026-04-06 is Chakri Day (Monday), adding 0 days rolls to 2026-04-07 (Tuesday)
  const holidayRoll = calculateLegalDeadline('2026-04-06', 0, 'days');
  assert.equal(holidayRoll.rawDateIso, '2026-04-06');
  assert.equal(holidayRoll.adjustedDateIso, '2026-04-07');
  assert.equal(holidayRoll.shiftedDays, 1);

  // 2026-04-10 + 1 day = 2026-04-11 (Sat) -> Sun -> Mon 13..Wed 15 Songkran -> Thu 2026-04-16
  const songkranRoll = calculateLegalDeadline('2026-04-10', 1, 'days');
  assert.equal(songkranRoll.rawDateIso, '2026-04-11');
  assert.equal(songkranRoll.adjustedDateIso, '2026-04-16');
  assert.equal(songkranRoll.shiftedDays, 5);
});

test('buildSimpleLoanAgreement embeds BAHTTEXT and formatted principal amount', () => {
  const doc = buildSimpleLoanAgreement({
    dateIso: '2026-12-03',
    lenderName: 'นาย ก',
    borrowerName: 'นาง ข',
    amountBaht: 50000,
    interestRatePercent: 5,
    dueDateIso: '2027-06-03',
    bankAccountInfo: 'กสิกรไทย 123-4-56789-0',
  });
  assert.ok(doc.includes('50,000.00 บาท'));
  assert.ok(doc.includes('ห้าหมื่นบาทถ้วน'));
  assert.ok(doc.includes('ร้อยละ 5%'));
});
