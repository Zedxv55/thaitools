import {
  PERSONAL_TAX_ALLOWANCES,
  SEVERANCE_TIERS,
  SSO_RATES,
  THAI_INCOME_TAX_BRACKETS,
} from './rates';

export interface TaxBracketBreakdown {
  label: string;
  ratePercent: number;
  taxableInBracket: number;
  taxAmount: number;
}

export interface PersonalTaxResult {
  annualIncome: number;
  expenseDeduction: number;
  totalAllowances: number;
  netTaxableIncome: number;
  totalTax: number;
  effectiveTaxRate: number;
  monthlyTaxEstimate: number;
  brackets: TaxBracketBreakdown[];
}

export function calculateThaiPersonalTax(input: {
  monthlySalary: number;
  annualBonus?: number;
  otherAnnualIncome?: number;
  hasSpouseNoIncome?: boolean;
  childrenCount?: number;
  parentsCount?: number;
  annualSso?: number;
  pvdOrRmf?: number;
  lifeInsurance?: number;
  thaiEsg?: number;
  homeInterest?: number;
  otherDeductions?: number;
}): PersonalTaxResult {
  const annualSalary = Math.max(0, input.monthlySalary) * 12;
  const bonus = Math.max(0, input.annualBonus ?? 0);
  const otherInc = Math.max(0, input.otherAnnualIncome ?? 0);
  const annualIncome = annualSalary + bonus + otherInc;

  const expenseDeduction = Math.min(
    PERSONAL_TAX_ALLOWANCES.expenseMax,
    annualIncome * PERSONAL_TAX_ALLOWANCES.expenseRate,
  );

  const pvd = Math.min(PERSONAL_TAX_ALLOWANCES.retirementFundMax, Math.max(0, input.pvdOrRmf ?? 0));
  const insurance = Math.min(PERSONAL_TAX_ALLOWANCES.lifeInsuranceMax, Math.max(0, input.lifeInsurance ?? 0));
  const thaiEsgCap = Math.min(PERSONAL_TAX_ALLOWANCES.thaiEsgMax, annualIncome * 0.3);
  const thaiEsg = Math.min(thaiEsgCap, Math.max(0, input.thaiEsg ?? 0));
  const homeInt = Math.min(PERSONAL_TAX_ALLOWANCES.homeLoanInterestMax, Math.max(0, input.homeInterest ?? 0));
  const parents = Math.min(4, Math.max(0, Math.floor(input.parentsCount ?? 0))) * PERSONAL_TAX_ALLOWANCES.parentAllowance;
  const children = Math.max(0, Math.floor(input.childrenCount ?? 0)) * PERSONAL_TAX_ALLOWANCES.childAllowance;
  const spouse = input.hasSpouseNoIncome ? PERSONAL_TAX_ALLOWANCES.spouseAllowance : 0;
  const sso = Math.max(0, input.annualSso ?? 0);
  const extra = Math.max(0, input.otherDeductions ?? 0);

  const totalAllowances =
    PERSONAL_TAX_ALLOWANCES.personalAllowance +
    spouse +
    children +
    parents +
    sso +
    pvd +
    insurance +
    thaiEsg +
    homeInt +
    extra;

  const netTaxableIncome = Math.max(0, annualIncome - expenseDeduction - totalAllowances);

  let totalTax = 0;
  const brackets: TaxBracketBreakdown[] = [];

  for (const b of THAI_INCOME_TAX_BRACKETS) {
    const upper = b.max;
    const lower = b.min;
    const taxableInBracket = Math.max(0, Math.min(netTaxableIncome, upper) - lower);
    const taxAmount = taxableInBracket * b.rate;
    totalTax += taxAmount;
    const label =
      upper === Infinity
        ? `เกิน ${lower.toLocaleString('th-TH')} บาท`
        : `${(lower + (lower === 0 ? 0 : 1)).toLocaleString('th-TH')} – ${upper.toLocaleString('th-TH')} บาท`;
    brackets.push({
      label,
      ratePercent: Math.round(b.rate * 100),
      taxableInBracket,
      taxAmount,
    });
  }

  return {
    annualIncome,
    expenseDeduction,
    totalAllowances,
    netTaxableIncome,
    totalTax,
    effectiveTaxRate: annualIncome > 0 ? (totalTax / annualIncome) * 100 : 0,
    monthlyTaxEstimate: totalTax / 12,
    brackets,
  };
}

export function calculateNetSalarySso(input: {
  monthlySalary: number;
  monthlyAllowance?: number;
  pvdPercent?: number;
  ssoWageCap?: number;
  includeSso?: boolean;
}): {
  grossMonthly: number;
  ssoMonthly: number;
  pvdMonthly: number;
  taxMonthly: number;
  netMonthly: number;
  annualTax: number;
} {
  const baseSalary = Math.max(0, input.monthlySalary);
  const allowance = Math.max(0, input.monthlyAllowance ?? 0);
  const grossMonthly = baseSalary + allowance;
  const includeSso = input.includeSso !== false;
  const cap = input.ssoWageCap ?? SSO_RATES.defaultWageCap;
  const ssoBase = includeSso && grossMonthly > 0 ? Math.min(cap, Math.max(SSO_RATES.minWageBase, baseSalary)) : 0;
  const ssoMonthly = includeSso && grossMonthly > 0 ? Math.round(ssoBase * SSO_RATES.employeeRate) : 0;
  const pvdMonthly = Math.round(baseSalary * (Math.max(0, Math.min(15, input.pvdPercent ?? 0)) / 100));

  const taxResult = calculateThaiPersonalTax({
    monthlySalary: grossMonthly,
    annualSso: ssoMonthly * 12,
    pvdOrRmf: pvdMonthly * 12,
  });

  const taxMonthly = taxResult.monthlyTaxEstimate;
  const netMonthly = Math.max(0, grossMonthly - ssoMonthly - pvdMonthly - taxMonthly);

  return {
    grossMonthly,
    ssoMonthly,
    pvdMonthly,
    taxMonthly,
    netMonthly,
    annualTax: taxResult.totalTax,
  };
}

export type WithholdingMode = 'deduct' | 'pay-once' | 'pay-forever';

export function calculateWithholdingTax(
  amount: number,
  ratePercent: number,
  mode: WithholdingMode,
): {
  baseAmount: number;
  taxAmount: number;
  netPayToRecipient: number;
  certificateIncomeAmount: number;
} {
  const cleanAmount = Math.max(0, amount);
  const rate = Math.max(0, Math.min(50, ratePercent)) / 100;

  if (mode === 'deduct') {
    const taxAmount = cleanAmount * rate;
    return {
      baseAmount: cleanAmount,
      taxAmount,
      netPayToRecipient: cleanAmount - taxAmount,
      certificateIncomeAmount: cleanAmount,
    };
  }

  if (mode === 'pay-once') {
    const firstTax = cleanAmount * rate;
    const certificateIncomeAmount = cleanAmount + firstTax;
    const taxAmount = certificateIncomeAmount * rate;
    return {
      baseAmount: cleanAmount,
      taxAmount,
      netPayToRecipient: cleanAmount,
      certificateIncomeAmount,
    };
  }

  // pay-forever (gross-up)
  const gross = rate < 1 ? cleanAmount / (1 - rate) : cleanAmount;
  const taxAmount = gross - cleanAmount;
  return {
    baseAmount: cleanAmount,
    taxAmount,
    netPayToRecipient: cleanAmount,
    certificateIncomeAmount: gross,
  };
}

export function calculateOvertimePay(input: {
  salaryType: 'monthly' | 'daily';
  baseWage: number;
  workHoursPerDay?: number;
  otNormalHours?: number;
  holidayWorkHours?: number;
  holidayOtHours?: number;
}): {
  hourlyRate: number;
  normalOtPay: number;
  holidayWorkPay: number;
  holidayOtPay: number;
  totalOtPay: number;
} {
  const hoursPerDay = Math.max(1, input.workHoursPerDay ?? 8);
  const dailyRate = input.salaryType === 'monthly' ? Math.max(0, input.baseWage) / 30 : Math.max(0, input.baseWage);
  const hourlyRate = dailyRate / hoursPerDay;

  const normalOtPay = hourlyRate * 1.5 * Math.max(0, input.otNormalHours ?? 0);
  const holidayMultiplier = input.salaryType === 'monthly' ? 1 : 2;
  const holidayWorkPay = hourlyRate * holidayMultiplier * Math.max(0, input.holidayWorkHours ?? 0);
  const holidayOtPay = hourlyRate * 3 * Math.max(0, input.holidayOtHours ?? 0);

  return {
    hourlyRate,
    normalOtPay,
    holidayWorkPay,
    holidayOtPay,
    totalOtPay: normalOtPay + holidayWorkPay + holidayOtPay,
  };
}

export function calculateSeverancePay(monthlySalary: number, totalTenureDays: number): {
  tierLabel: string;
  compensationDays: number;
  dailyWage: number;
  severanceAmount: number;
} {
  const days = Math.max(0, Math.floor(totalTenureDays));
  const salary = Math.max(0, monthlySalary);
  const tier =
    SEVERANCE_TIERS.find((t) => days >= t.minDays && days < t.maxDaysExclusive) ??
    SEVERANCE_TIERS[SEVERANCE_TIERS.length - 1];
  const dailyWage = salary / 30;
  return {
    tierLabel: tier.label,
    compensationDays: tier.compensationDays,
    dailyWage,
    severanceAmount: dailyWage * tier.compensationDays,
  };
}

export function calculateCompoundInterest(input: {
  principal: number;
  monthlyContribution: number;
  annualRatePercent: number;
  years: number;
  compoundingPerYear?: number;
}): {
  finalBalance: number;
  totalPrincipal: number;
  totalInterest: number;
  yearlySchedule: Array<{ year: number; contributed: number; interestEarned: number; balance: number }>;
} {
  const p = Math.max(0, input.principal);
  const m = Math.max(0, input.monthlyContribution);
  const r = Math.max(0, input.annualRatePercent) / 100;
  const years = Math.max(1, Math.min(60, Math.floor(input.years)));
  const monthlyRate = r / 12;

  let balance = p;
  let totalContributed = p;
  const yearlySchedule: Array<{ year: number; contributed: number; interestEarned: number; balance: number }> = [];

  for (let y = 1; y <= years; y++) {
    for (let month = 1; month <= 12; month++) {
      balance = (balance + m) * (1 + monthlyRate);
      totalContributed += m;
    }
    yearlySchedule.push({
      year: y,
      contributed: totalContributed,
      interestEarned: balance - totalContributed,
      balance,
    });
  }

  return {
    finalBalance: balance,
    totalPrincipal: totalContributed,
    totalInterest: balance - totalContributed,
    yearlySchedule,
  };
}

export function convertFlatToEffectiveRate(
  principal: number,
  flatAnnualRatePercent: number,
  months: number,
): {
  monthlyInstallment: number;
  totalInterest: number;
  totalPayment: number;
  effectiveAnnualRatePercent: number;
} {
  const p = Math.max(1, principal);
  const n = Math.max(1, Math.floor(months));
  const flatRate = Math.max(0, flatAnnualRatePercent) / 100;
  const years = n / 12;

  const totalInterest = p * flatRate * years;
  const totalPayment = p + totalInterest;
  const monthlyInstallment = totalPayment / n;

  if (totalInterest === 0) {
    return {
      monthlyInstallment,
      totalInterest: 0,
      totalPayment,
      effectiveAnnualRatePercent: 0,
    };
  }

  // Binary search for monthly effective rate i where PMT(p, i, n) == monthlyInstallment
  let low = 0;
  let high = 0.5; // up to 600% APR
  for (let iter = 0; iter < 60; iter++) {
    const mid = (low + high) / 2;
    const pmt = (p * mid) / (1 - Math.pow(1 + mid, -n));
    if (pmt > monthlyInstallment) {
      high = mid;
    } else {
      low = mid;
    }
  }
  const effectiveMonthly = (low + high) / 2;
  return {
    monthlyInstallment,
    totalInterest,
    totalPayment,
    effectiveAnnualRatePercent: effectiveMonthly * 12 * 100,
  };
}

export function calculateCarLoan(input: {
  carPrice: number;
  downPayment: number;
  flatAnnualRatePercent: number;
  months: number;
  includeVat7OnInstallment?: boolean;
}): {
  loanAmount: number;
  totalInterest: number;
  monthlyBeforeVat: number;
  monthlyVat: number;
  monthlyInstallment: number;
  totalPaymentWithDown: number;
} {
  const price = Math.max(0, input.carPrice);
  const down = Math.min(price, Math.max(0, input.downPayment));
  const loanAmount = Math.max(0, price - down);
  const months = Math.max(1, Math.floor(input.months));
  const rate = Math.max(0, input.flatAnnualRatePercent) / 100;
  const totalInterest = loanAmount * rate * (months / 12);
  const monthlyBeforeVat = (loanAmount + totalInterest) / months;
  const monthlyVat = input.includeVat7OnInstallment ? monthlyBeforeVat * 0.07 : 0;
  const monthlyInstallment = monthlyBeforeVat + monthlyVat;

  return {
    loanAmount,
    totalInterest,
    monthlyBeforeVat,
    monthlyVat,
    monthlyInstallment,
    totalPaymentWithDown: down + monthlyInstallment * months,
  };
}

export function calculateBreakEven(
  fixedCost: number,
  variableCostPerUnit: number,
  sellingPricePerUnit: number,
): {
  contributionMarginPerUnit: number;
  breakEvenUnits: number;
  breakEvenRevenue: number;
} {
  const contribution = sellingPricePerUnit - variableCostPerUnit;
  if (contribution <= 0) {
    throw new Error('ราคาขายต่อหน่วยต้องมากกว่าราคาต้นทุนผันแปรต่อหน่วยจึงจะถึงจุดคุ้มทุน');
  }
  const units = Math.ceil(Math.max(0, fixedCost) / contribution);
  const exactUnits = Math.max(0, fixedCost) / contribution;
  return {
    contributionMarginPerUnit: contribution,
    breakEvenUnits: units,
    breakEvenRevenue: exactUnits * sellingPricePerUnit,
  };
}

export function calculateRoiAndMargin(cost: number, sellingOrFinalValue: number): {
  profit: number;
  roiPercent: number;
  grossMarginPercent: number;
  markupPercent: number;
} {
  const c = Math.max(0, cost);
  const v = Math.max(0, sellingOrFinalValue);
  const profit = v - c;
  return {
    profit,
    roiPercent: c > 0 ? (profit / c) * 100 : 0,
    grossMarginPercent: v > 0 ? (profit / v) * 100 : 0,
    markupPercent: c > 0 ? (profit / c) * 100 : 0,
  };
}

export function calculateRetirementPlan(input: {
  currentAge: number;
  retireAge: number;
  lifeExpectancy: number;
  monthlyExpenseToday: number;
  inflationPercent: number;
  expectedReturnPercent: number;
  currentSavings: number;
}): {
  yearsToRetire: number;
  yearsInRetirement: number;
  monthlyExpenseAtRetirement: number;
  targetRetirementCorpus: number;
  projectedCurrentSavings: number;
  requiredMonthlySaving: number;
} {
  const yearsToRetire = Math.max(1, input.retireAge - input.currentAge);
  const yearsInRetirement = Math.max(1, input.lifeExpectancy - input.retireAge);
  const inf = Math.max(0, input.inflationPercent) / 100;
  const ret = Math.max(0, input.expectedReturnPercent) / 100;

  const monthlyExpenseAtRetirement = input.monthlyExpenseToday * Math.pow(1 + inf, yearsToRetire);
  const targetRetirementCorpus = monthlyExpenseAtRetirement * 12 * yearsInRetirement;
  const projectedCurrentSavings = Math.max(0, input.currentSavings) * Math.pow(1 + ret, yearsToRetire);
  const shortfall = Math.max(0, targetRetirementCorpus - projectedCurrentSavings);

  const months = yearsToRetire * 12;
  const monthlyRate = ret / 12;
  let requiredMonthlySaving = 0;
  if (shortfall > 0) {
    if (monthlyRate === 0) {
      requiredMonthlySaving = shortfall / months;
    } else {
      requiredMonthlySaving = (shortfall * monthlyRate) / (Math.pow(1 + monthlyRate, months) - 1);
    }
  }

  return {
    yearsToRetire,
    yearsInRetirement,
    monthlyExpenseAtRetirement,
    targetRetirementCorpus,
    projectedCurrentSavings,
    requiredMonthlySaving,
  };
}

export function calculateBillSplit(input: {
  subtotal: number;
  serviceChargePercent: number;
  vatPercent: number;
  tipAmount: number;
  peopleCount: number;
}): {
  serviceCharge: number;
  vatAmount: number;
  grandTotal: number;
  perPerson: number;
} {
  const sub = Math.max(0, input.subtotal);
  const sc = Math.round(sub * Math.max(0, input.serviceChargePercent)) / 100;
  const vatBase = sub + sc;
  const vat = Math.round(vatBase * Math.max(0, input.vatPercent)) / 100;
  const grandTotal = Math.round((vatBase + vat + Math.max(0, input.tipAmount)) * 100) / 100;
  const people = Math.max(1, Math.floor(input.peopleCount));
  return {
    serviceCharge: sc,
    vatAmount: vat,
    grandTotal,
    perPerson: grandTotal / people,
  };
}
