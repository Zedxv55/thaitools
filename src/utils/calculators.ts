// 1. VAT & Discount Calculator
export interface VatDiscountInput {
  amount: number;
  vatRate: number; // e.g. 7
  mode: 'exclude_vat' | 'include_vat';
  discountType: 'percent' | 'fixed';
  discountValue: number;
}

export interface VatDiscountResult {
  originalAmount: number;
  discountAmount: number;
  afterDiscount: number;
  priceBeforeVat: number;
  vatAmount: number;
  grandTotal: number;
}

export function calculateVatAndDiscount(input: VatDiscountInput): VatDiscountResult {
  const { amount, vatRate, mode, discountType, discountValue } = input;
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('กรุณากรอกจำนวนเงินที่มากกว่าหรือเท่ากับ 0');
  }
  if (!Number.isFinite(vatRate) || vatRate < 0 || vatRate > 100) {
    throw new Error('อัตรา VAT ต้องอยู่ระหว่าง 0% ถึง 100%');
  }
  if (!Number.isFinite(discountValue) || discountValue < 0) {
    throw new Error('ส่วนลดต้องไม่ติดลบ');
  }
  if (discountType === 'percent' && discountValue > 100) {
    throw new Error('ส่วนลดเปอร์เซ็นต์ต้องไม่เกิน 100%');
  }

  const discountAmount =
    discountType === 'percent'
      ? (amount * discountValue) / 100
      : Math.min(amount, discountValue);

  const afterDiscount = Math.max(0, amount - discountAmount);

  if (mode === 'exclude_vat') {
    const priceBeforeVat = afterDiscount;
    const vatAmount = (priceBeforeVat * vatRate) / 100;
    const grandTotal = priceBeforeVat + vatAmount;
    return {
      originalAmount: amount,
      discountAmount,
      afterDiscount,
      priceBeforeVat,
      vatAmount,
      grandTotal,
    };
  } else {
    const grandTotal = afterDiscount;
    const priceBeforeVat = (grandTotal * 100) / (100 + vatRate);
    const vatAmount = grandTotal - priceBeforeVat;
    return {
      originalAmount: amount,
      discountAmount,
      afterDiscount,
      priceBeforeVat,
      vatAmount,
      grandTotal,
    };
  }
}

// 2. Loan Calculator (Effective / Reducing Balance & Flat Rate)
export interface LoanInput {
  principal: number;
  annualInterestRate: number; // % per year
  months: number;
  interestType: 'effective' | 'flat';
}

export interface LoanScheduleRow {
  month: number;
  payment: number;
  principalPaid: number;
  interestPaid: number;
  remainingBalance: number;
}

export interface LoanResult {
  monthlyPayment: number;
  totalPayment: number;
  totalInterest: number;
  principal: number;
  schedule: LoanScheduleRow[];
}

export function calculateLoan(input: LoanInput): LoanResult {
  const { principal, annualInterestRate, months, interestType } = input;
  if (!Number.isFinite(principal) || principal <= 0) {
    throw new Error('วงเงินกู้ต้องมากกว่า 0 บาท');
  }
  if (!Number.isFinite(annualInterestRate) || annualInterestRate < 0 || annualInterestRate > 100) {
    throw new Error('อัตราดอกเบี้ยต่อปีต้องอยู่ระหว่าง 0% ถึง 100%');
  }
  if (!Number.isInteger(months) || months < 1 || months > 600) {
    throw new Error('ระยะเวลาผ่อนต้องเป็นจำนวนเดือนเต็มระหว่าง 1 ถึง 600 เดือน');
  }

  const schedule: LoanScheduleRow[] = [];

  if (interestType === 'flat') {
    const years = months / 12;
    const totalInterest = principal * (annualInterestRate / 100) * years;
    const totalPayment = principal + totalInterest;
    const monthlyPayment = totalPayment / months;
    const monthlyPrincipal = principal / months;
    const monthlyInterest = totalInterest / months;
    let remaining = principal;

    for (let m = 1; m <= months; m++) {
      remaining = Math.max(0, remaining - monthlyPrincipal);
      schedule.push({
        month: m,
        payment: monthlyPayment,
        principalPaid: monthlyPrincipal,
        interestPaid: monthlyInterest,
        remainingBalance: m === months ? 0 : remaining,
      });
    }

    return {
      monthlyPayment,
      totalPayment,
      totalInterest,
      principal,
      schedule,
    };
  }

  // Effective / Reducing balance
  const monthlyRate = annualInterestRate / 100 / 12;
  let monthlyPayment: number;

  if (monthlyRate === 0) {
    monthlyPayment = principal / months;
  } else {
    const pow = Math.pow(1 + monthlyRate, months);
    monthlyPayment = (principal * monthlyRate * pow) / (pow - 1);
  }

  let balance = principal;
  let totalInterest = 0;
  let totalPayment = 0;

  for (let m = 1; m <= months; m++) {
    const interestPaid = balance * monthlyRate;
    let principalPaid = monthlyPayment - interestPaid;
    let payment = monthlyPayment;

    if (m === months || principalPaid > balance) {
      principalPaid = balance;
      payment = principalPaid + interestPaid;
      balance = 0;
    } else {
      balance -= principalPaid;
    }

    totalInterest += interestPaid;
    totalPayment += payment;

    schedule.push({
      month: m,
      payment,
      principalPaid,
      interestPaid,
      remainingBalance: Math.max(0, balance),
    });
  }

  return {
    monthlyPayment,
    totalPayment,
    totalInterest,
    principal,
    schedule,
  };
}

// 3. BMI + BMR + TDEE Calculator
export type Gender = 'male' | 'female';
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { factor: number; label: string; desc: string }> = {
  sedentary: { factor: 1.2, label: 'ไม่ออกกำลังกาย / นั่งทำงานเป็นหลัก', desc: 'เดินเล็กน้อยในชีวิตประจำวัน' },
  light: { factor: 1.375, label: 'ออกกำลังกายเบา ๆ 1–3 วัน/สัปดาห์', desc: 'เดินเร็ว โยคะ หรือออกกำลังกายเบา' },
  moderate: { factor: 1.55, label: 'ออกกำลังกายปานกลาง 3–5 วัน/สัปดาห์', desc: 'วิ่ง ปั่นจักรยาน ว่ายน้ำ หรือเวทเทรนนิ่ง' },
  active: { factor: 1.725, label: 'ออกกำลังกายหนัก 6–7 วัน/สัปดาห์', desc: 'ฝึกซ้อมกีฬาเป็นประจำทุกวัน' },
  very_active: { factor: 1.9, label: 'ออกกำลังกายหนักมาก / งานใช้แรงงาน', desc: 'ฝึกซ้อมวันละ 2 รอบ หรือทำงานหนักทั้งวัน' },
};

export interface HealthMetricsInput {
  weightKg: number;
  heightCm: number;
  age: number;
  gender: Gender;
  activityLevel: ActivityLevel;
}

export interface HealthMetricsResult {
  bmi: number;
  bmiCategory: string;
  bmiAdvice: string;
  bmiColor: 'blue' | 'green' | 'amber' | 'red';
  idealWeightRange: [number, number];
  bmr: number;
  tdee: number;
  loseWeightCalories: number;
  gainWeightCalories: number;
}

export function calculateHealthMetrics(input: HealthMetricsInput): HealthMetricsResult {
  const { weightKg, heightCm, age, gender, activityLevel } = input;
  if (!Number.isFinite(weightKg) || weightKg < 10 || weightKg > 350) {
    throw new Error('น้ำหนักต้องอยู่ระหว่าง 10 ถึง 350 กิโลกรัม');
  }
  if (!Number.isFinite(heightCm) || heightCm < 50 || heightCm > 260) {
    throw new Error('ส่วนสูงต้องอยู่ระหว่าง 50 ถึง 260 เซนติเมตร');
  }
  if (!Number.isFinite(age) || age < 5 || age > 120) {
    throw new Error('อายุต้องอยู่ระหว่าง 5 ถึง 120 ปี');
  }

  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);

  // เกณฑ์มาตรฐานสำหรับคนเอเชีย (WHO Asia-Pacific)
  let bmiCategory = '';
  let bmiAdvice = '';
  let bmiColor: 'blue' | 'green' | 'amber' | 'red' = 'green';

  if (bmi < 18.5) {
    bmiCategory = 'น้ำหนักน้อย / ผอม';
    bmiAdvice = 'ควรรับประทานอาหารให้ครบ 5 หมู่ เพิ่มโปรตีนและพลังงานอย่างเหมาะสมควบคู่กับการเวทเทรนนิ่ง';
    bmiColor = 'blue';
  } else if (bmi < 23) {
    bmiCategory = 'สมส่วน (เกณฑ์ปกติคนเอเชีย)';
    bmiAdvice = 'น้ำหนักอยู่ในเกณฑ์ดีต่อสุขภาพ ควรรักษาสมดุลอาหารและออกกำลังกายสม่ำเสมอ';
    bmiColor = 'green';
  } else if (bmi < 25) {
    bmiCategory = 'น้ำหนักเกิน / ท้วม';
    bmiAdvice = 'เริ่มมีความเสี่ยงต่อโรคเมตาบอลิซึม ควรคุมปริมาณน้ำตาล-ไขมันและเพิ่มกิจกรรมทางกาย';
    bmiColor = 'amber';
  } else if (bmi < 30) {
    bmiCategory = 'อ้วนระดับ 1';
    bmiAdvice = 'ควรปรับพฤติกรรมการกินให้อยู่ในช่วงขาดดุลพลังงาน (ต่ำกว่า TDEE เล็กน้อย) และออกกำลังกายสม่ำเสมอ';
    bmiColor = 'red';
  } else {
    bmiCategory = 'อ้วนระดับ 2';
    bmiAdvice = 'มีความเสี่ยงสูงต่อโรคเรื้อรัง แนะนำให้ปรึกษาแพทย์หรือนักโภชนาการเพื่อวางแผนลดน้ำหนักอย่างปลอดภัย';
    bmiColor = 'red';
  }

  const idealMin = 18.5 * heightM * heightM;
  const idealMax = 22.9 * heightM * heightM;

  // Mifflin-St Jeor Equation
  const bmr =
    gender === 'male'
      ? 10 * weightKg + 6.25 * heightCm - 5 * age + 5
      : 10 * weightKg + 6.25 * heightCm - 5 * age - 161;

  const tdee = bmr * ACTIVITY_MULTIPLIERS[activityLevel].factor;

  return {
    bmi,
    bmiCategory,
    bmiAdvice,
    bmiColor,
    idealWeightRange: [idealMin, idealMax],
    bmr,
    tdee,
    loseWeightCalories: Math.max(1200, Math.round(tdee - 500)),
    gainWeightCalories: Math.round(tdee + 350),
  };
}

// 4. Unit Converter
export type UnitCategory = 'length' | 'weight' | 'area' | 'temperature' | 'data';

export interface UnitDefinition {
  id: string;
  label: string;
  toBase: (val: number) => number;
  fromBase: (base: number) => number;
}

export const UNIT_DEFINITIONS: Record<UnitCategory, { title: string; units: UnitDefinition[] }> = {
  length: {
    title: 'ความยาว',
    units: [
      { id: 'mm', label: 'มิลลิเมตร (mm)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'cm', label: 'เซนติเมตร (cm)', toBase: (v) => v / 100, fromBase: (b) => b * 100 },
      { id: 'm', label: 'เมตร (m)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'km', label: 'กิโลเมตร (km)', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'inch', label: 'นิ้ว (in)', toBase: (v) => v * 0.0254, fromBase: (b) => b / 0.0254 },
      { id: 'ft', label: 'ฟุต (ft)', toBase: (v) => v * 0.3048, fromBase: (b) => b / 0.3048 },
      { id: 'yd', label: 'หลา (yd)', toBase: (v) => v * 0.9144, fromBase: (b) => b / 0.9144 },
      { id: 'mile', label: 'ไมล์ (mi)', toBase: (v) => v * 1609.344, fromBase: (b) => b / 1609.344 },
      { id: 'wa', label: 'วา (ไทย)', toBase: (v) => v * 2, fromBase: (b) => b / 2 },
    ],
  },
  weight: {
    title: 'น้ำหนัก',
    units: [
      { id: 'mg', label: 'มิลลิกรัม (mg)', toBase: (v) => v / 1_000_000, fromBase: (b) => b * 1_000_000 },
      { id: 'g', label: 'กรัม (g)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'kg', label: 'กิโลกรัม (kg)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'ton', label: 'ตัน (Metric Ton)', toBase: (v) => v * 1000, fromBase: (b) => b / 1000 },
      { id: 'oz', label: 'ออนซ์ (oz)', toBase: (v) => v * 0.028349523125, fromBase: (b) => b / 0.028349523125 },
      { id: 'lb', label: 'ปอนด์ (lb)', toBase: (v) => v * 0.45359237, fromBase: (b) => b / 0.45359237 },
      { id: 'kheed', label: 'ขีด (100 กรัม)', toBase: (v) => v * 0.1, fromBase: (b) => b / 0.1 },
    ],
  },
  area: {
    title: 'พื้นที่ (รวมหน่วยไทย)',
    units: [
      { id: 'sqm', label: 'ตารางเมตร (ตร.ม.)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'sqwah', label: 'ตารางวา (ตร.ว.)', toBase: (v) => v * 4, fromBase: (b) => b / 4 },
      { id: 'ngan', label: 'งาน (100 ตร.ว.)', toBase: (v) => v * 400, fromBase: (b) => b / 400 },
      { id: 'rai', label: 'ไร่ (4 งาน = 1,600 ตร.ม.)', toBase: (v) => v * 1600, fromBase: (b) => b / 1600 },
      { id: 'sqft', label: 'ตารางฟุต (sq ft)', toBase: (v) => v * 0.09290304, fromBase: (b) => b / 0.09290304 },
      { id: 'acre', label: 'เอเคอร์ (Acre)', toBase: (v) => v * 4046.8564224, fromBase: (b) => b / 4046.8564224 },
      { id: 'hectare', label: 'เฮกตาร์ (Hectare)', toBase: (v) => v * 10000, fromBase: (b) => b / 10000 },
    ],
  },
  temperature: {
    title: 'อุณหภูมิ',
    units: [
      { id: 'c', label: 'เซลเซียส (°C)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'ฟาเรนไฮต์ (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { id: 'k', label: 'เคลวิน (K)', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
  data: {
    title: 'ขนาดไฟล์ดิจิทัล',
    units: [
      { id: 'byte', label: 'ไบต์ (Byte)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'kb', label: 'กิโลไบต์ (KB - ฐาน 1000)', toBase: (v) => v * 1e3, fromBase: (b) => b / 1e3 },
      { id: 'kib', label: 'กิบิไบต์ (KiB - ฐาน 1024)', toBase: (v) => v * 1024, fromBase: (b) => b / 1024 },
      { id: 'mb', label: 'เมกะไบต์ (MB - ฐาน 1000)', toBase: (v) => v * 1e6, fromBase: (b) => b / 1e6 },
      { id: 'mib', label: 'เมบิไบต์ (MiB - ฐาน 1024)', toBase: (v) => v * 1024 ** 2, fromBase: (b) => b / 1024 ** 2 },
      { id: 'gb', label: 'กิกะไบต์ (GB - ฐาน 1000)', toBase: (v) => v * 1e9, fromBase: (b) => b / 1e9 },
      { id: 'gib', label: 'กิบิไบต์ (GiB - ฐาน 1024)', toBase: (v) => v * 1024 ** 3, fromBase: (b) => b / 1024 ** 3 },
      { id: 'tb', label: 'เทราไบต์ (TB - ฐาน 1000)', toBase: (v) => v * 1e12, fromBase: (b) => b / 1e12 },
    ],
  },
};

export function convertUnit(category: UnitCategory, value: number, fromUnitId: string, toUnitId: string): number {
  if (!Number.isFinite(value)) {
    throw new Error('กรุณากรอกตัวเลขที่ถูกต้อง');
  }
  const units = UNIT_DEFINITIONS[category].units;
  const fromUnit = units.find((u) => u.id === fromUnitId);
  const toUnit = units.find((u) => u.id === toUnitId);
  if (!fromUnit || !toUnit) {
    throw new Error('ไม่พบหน่วยที่เลือก');
  }
  const base = fromUnit.toBase(value);
  return toUnit.fromBase(base);
}

/**
 * แปลงตารางเมตรเป็นรูปแบบ ไร่-งาน-ตารางวา
 */
export function sqmToThaiAreaBreakdown(sqm: number): { rai: number; ngan: number; sqwah: number } {
  if (!Number.isFinite(sqm) || sqm < 0) {
    return { rai: 0, ngan: 0, sqwah: 0 };
  }
  const totalSqwah = sqm / 4;
  const rai = Math.floor(totalSqwah / 400);
  const remAfterRai = totalSqwah - rai * 400;
  const ngan = Math.floor(remAfterRai / 100);
  const sqwah = Number((remAfterRai - ngan * 100).toFixed(2));
  return { rai, ngan, sqwah };
}

export function thaiAreaToSqm(rai: number, ngan: number, sqwah: number): number {
  return rai * 1600 + ngan * 400 + sqwah * 4;
}
