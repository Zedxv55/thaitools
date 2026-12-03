import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBillSplit,
  calculateBreakEven,
  calculateCarLoan,
  calculateCompoundInterest,
  calculateNetSalarySso,
  calculateOvertimePay,
  calculateRetirementPlan,
  calculateRoiAndMargin,
  calculateSeverancePay,
  calculateThaiPersonalTax,
  calculateWithholdingTax,
  convertFlatToEffectiveRate,
} from './financeUtils';

test('calculateThaiPersonalTax exempts net taxable income up to 150,000 THB', () => {
  const res = calculateThaiPersonalTax({ monthlySalary: 25_000, annualSso: 9_000 });
  // Income = 300k, expense = 100k, allowance = 60k + 9k = 69k -> net = 131k <= 150k
  assert.equal(res.netTaxableIncome, 131_000);
  assert.equal(res.totalTax, 0);
});

test('calculateThaiPersonalTax applies progressive brackets accurately', () => {
  const res = calculateThaiPersonalTax({ monthlySalary: 50_000 });
  // Income = 600k, expense = 100k, allowance = 60k -> net = 440k
  // 0..150k: 0, 150..300k (150k * 5%): 7,500, 300..440k (140k * 10%): 14,000 -> total 21,500
  assert.equal(res.netTaxableIncome, 440_000);
  assert.equal(res.totalTax, 21_500);
});

test('calculateNetSalarySso caps SSO at wage ceiling and computes net pay', () => {
  const res = calculateNetSalarySso({ monthlySalary: 30_000, ssoWageCap: 15_000 });
  assert.equal(res.ssoMonthly, 750);
  assert.ok(res.netMonthly < 30_000 && res.netMonthly > 25_000);

  const low = calculateNetSalarySso({ monthlySalary: 10_000, ssoWageCap: 15_000 });
  assert.equal(low.ssoMonthly, 500);
});

test('calculateWithholdingTax handles deduct, pay-once, and pay-forever modes', () => {
  const deduct = calculateWithholdingTax(10_000, 3, 'deduct');
  assert.equal(deduct.taxAmount, 300);
  assert.equal(deduct.netPayToRecipient, 9_700);

  const payOnce = calculateWithholdingTax(10_000, 3, 'pay-once');
  assert.equal(payOnce.netPayToRecipient, 10_000);
  assert.equal(payOnce.certificateIncomeAmount, 10_300);
  assert.equal(payOnce.taxAmount, 309);

  const payForever = calculateWithholdingTax(9_700, 3, 'pay-forever');
  assert.equal(Math.round(payForever.certificateIncomeAmount), 10_000);
  assert.equal(Math.round(payForever.taxAmount), 300);
});

test('calculateOvertimePay and calculateSeverancePay follow Thai labor law rules', () => {
  const ot = calculateOvertimePay({
    salaryType: 'monthly',
    baseWage: 24_000,
    workHoursPerDay: 8,
    otNormalHours: 2,
    holidayWorkHours: 8,
    holidayOtHours: 1,
  });
  // Hourly = 24000 / 30 / 8 = 100
  assert.equal(ot.hourlyRate, 100);
  assert.equal(ot.normalOtPay, 300);
  assert.equal(ot.holidayWorkPay, 800);
  assert.equal(ot.holidayOtPay, 300);
  assert.equal(ot.totalOtPay, 1_400);

  const sev = calculateSeverancePay(30_000, 365 * 4);
  assert.equal(sev.compensationDays, 180);
  assert.equal(sev.severanceAmount, 180_000);
});

test('compound interest, flat-to-effective, car loan, break-even, ROI, retirement, bill split', () => {
  const ci = calculateCompoundInterest({
    principal: 100_000,
    monthlyContribution: 0,
    annualRatePercent: 12,
    years: 1,
  });
  assert.ok(ci.finalBalance > 112_600 && ci.finalBalance < 112_800);

  const flatEff = convertFlatToEffectiveRate(500_000, 3, 48);
  assert.ok(flatEff.effectiveAnnualRatePercent > 5.5 && flatEff.effectiveAnnualRatePercent < 6.2);

  const car = calculateCarLoan({
    carPrice: 800_000,
    downPayment: 200_000,
    flatAnnualRatePercent: 2.5,
    months: 48,
    includeVat7OnInstallment: false,
  });
  assert.equal(car.loanAmount, 600_000);
  assert.equal(car.totalInterest, 60_000);
  assert.equal(car.monthlyInstallment, 13_750);

  const be = calculateBreakEven(50_000, 50, 150);
  assert.equal(be.breakEvenUnits, 500);
  assert.throws(() => calculateBreakEven(50_000, 150, 100));

  const roi = calculateRoiAndMargin(100, 150);
  assert.equal(roi.roiPercent, 50);
  assert.ok(Math.abs(roi.grossMarginPercent - 33.3333) < 0.01);

  const ret = calculateRetirementPlan({
    currentAge: 30,
    retireAge: 60,
    lifeExpectancy: 80,
    monthlyExpenseToday: 20_000,
    inflationPercent: 3,
    expectedReturnPercent: 6,
    currentSavings: 100_000,
  });
  assert.ok(ret.targetRetirementCorpus > 10_000_000);
  assert.ok(ret.requiredMonthlySaving > 0);

  const bill = calculateBillSplit({
    subtotal: 1_000,
    serviceChargePercent: 10,
    vatPercent: 7,
    tipAmount: 23,
    peopleCount: 4,
  });
  assert.equal(bill.serviceCharge, 100);
  assert.equal(bill.vatAmount, 77);
  assert.equal(bill.grandTotal, 1_200);
  assert.equal(bill.perPerson, 300);
});
