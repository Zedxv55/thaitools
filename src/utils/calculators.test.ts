import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateVatAndDiscount,
  calculateLoan,
  calculateHealthMetrics,
  convertUnit,
  sqmToThaiAreaBreakdown,
} from './calculators';

test('calculateVatAndDiscount computes exclusive and inclusive VAT accurately', () => {
  const excl = calculateVatAndDiscount({
    amount: 1000,
    vatRate: 7,
    mode: 'exclude_vat',
    discountType: 'percent',
    discountValue: 10,
  });
  assert.equal(excl.discountAmount, 100);
  assert.equal(excl.priceBeforeVat, 900);
  assert.equal(excl.vatAmount, 63);
  assert.equal(excl.grandTotal, 963);

  const incl = calculateVatAndDiscount({
    amount: 1070,
    vatRate: 7,
    mode: 'include_vat',
    discountType: 'fixed',
    discountValue: 0,
  });
  assert.ok(Math.abs(incl.priceBeforeVat - 1000) < 1e-6);
  assert.ok(Math.abs(incl.vatAmount - 70) < 1e-6);
});

test('calculateLoan computes flat and effective schedules accurately', () => {
  const flat = calculateLoan({
    principal: 120000,
    annualInterestRate: 5,
    months: 12,
    interestType: 'flat',
  });
  assert.equal(flat.totalInterest, 6000);
  assert.equal(flat.monthlyPayment, 10500);
  assert.equal(flat.schedule.length, 12);
  assert.equal(flat.schedule[11].remainingBalance, 0);

  const eff = calculateLoan({
    principal: 100000,
    annualInterestRate: 6,
    months: 12,
    interestType: 'effective',
  });
  assert.equal(eff.schedule.length, 12);
  assert.ok(eff.monthlyPayment > 8600 && eff.monthlyPayment < 8610);
  assert.equal(eff.schedule[11].remainingBalance, 0);
});

test('calculateHealthMetrics computes BMI, BMR, TDEE', () => {
  const res = calculateHealthMetrics({
    weightKg: 65,
    heightCm: 170,
    age: 30,
    gender: 'male',
    activityLevel: 'moderate',
  });
  assert.ok(Math.abs(res.bmi - 22.49) < 0.05);
  assert.equal(res.bmiCategory, 'สมส่วน (เกณฑ์ปกติคนเอเชีย)');
  assert.equal(res.bmr, 1567.5);
  assert.ok(Math.abs(res.tdee - 1567.5 * 1.55) < 0.01);
});

test('Thai land area conversions are exact', () => {
  assert.equal(convertUnit('area', 1, 'rai', 'ngan'), 4);
  assert.equal(convertUnit('area', 1, 'ngan', 'sqwah'), 100);
  assert.equal(convertUnit('area', 1, 'sqwah', 'sqm'), 4);
  assert.equal(convertUnit('area', 1, 'rai', 'sqm'), 1600);
  assert.deepEqual(sqmToThaiAreaBreakdown(2200), { rai: 1, ngan: 1, sqwah: 50 });
});
