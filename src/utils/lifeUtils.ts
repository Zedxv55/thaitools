/**
 * ฟังก์ชันคำนวณวันเวลา พ.ศ./ค.ศ. ชีวิตประจำวัน ค่าไฟ แอร์ ค่าน้ำมัน และสุขภาพ (Pure Logic)
 */

const THAI_MONTHS_FULL = [
  'มกราคม',
  'กุมภาพันธ์',
  'มีนาคม',
  'เมษายน',
  'พฤษภาคม',
  'มิถุนายน',
  'กรกฎาคม',
  'สิงหาคม',
  'กันยายน',
  'ตุลาคม',
  'พฤศจิกายน',
  'ธันวาคม',
] as const;

const THAI_DAYS_FULL = [
  'อาทิตย์',
  'จันทร์',
  'อังคาร',
  'พุธ',
  'พฤหัสบดี',
  'ศุกร์',
  'เสาร์',
] as const;

export function parseIsoDate(isoDate: string): Date {
  const m = isoDate.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error('รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)');
  const y = Number(m[1]);
  const mo = Number(m[2]) - 1;
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo, d));
  if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    throw new Error('วันที่ไม่อยู่ในปฏิทินจริง');
  }
  return dt;
}

export function diffCalendarYmd(start: Date, end: Date): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
} {
  let s = start;
  let e = end;
  if (s.getTime() > e.getTime()) {
    [s, e] = [e, s];
  }

  let years = e.getUTCFullYear() - s.getUTCFullYear();
  let months = e.getUTCMonth() - s.getUTCMonth();
  let days = e.getUTCDate() - s.getUTCDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(Date.UTC(e.getUTCFullYear(), e.getUTCMonth(), 0)).getUTCDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.round((e.getTime() - s.getTime()) / (24 * 60 * 60 * 1000));
  return { years, months, days, totalDays };
}

export function calculateExactAge(birthIso: string, targetIso: string): {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  birthYearBe: number;
  daysUntilNextBirthday: number;
} {
  const birth = parseIsoDate(birthIso);
  const target = parseIsoDate(targetIso);
  if (birth.getTime() > target.getTime()) {
    throw new Error('วันเกิดต้องไม่เกินวันที่ต้องการคำนวณ');
  }

  const diff = diffCalendarYmd(birth, target);

  let nextBdayYear = target.getUTCFullYear();
  let nextBday = new Date(Date.UTC(nextBdayYear, birth.getUTCMonth(), birth.getUTCDate()));
  if (nextBday.getTime() < target.getTime()) {
    nextBdayYear += 1;
    nextBday = new Date(Date.UTC(nextBdayYear, birth.getUTCMonth(), birth.getUTCDate()));
  }
  const daysUntilNextBirthday = Math.round((nextBday.getTime() - target.getTime()) / (24 * 60 * 60 * 1000));

  return {
    ...diff,
    birthYearBe: birth.getUTCFullYear() + 543,
    daysUntilNextBirthday,
  };
}

export function formatThaiOfficialDate(isoDate: string): {
  adYear: number;
  beYear: number;
  thaiFullDate: string;
  thaiShortDate: string;
  weekdayName: string;
} {
  const dt = parseIsoDate(isoDate);
  const adYear = dt.getUTCFullYear();
  const beYear = adYear + 543;
  const monthIdx = dt.getUTCMonth();
  const day = dt.getUTCDate();
  const weekdayName = THAI_DAYS_FULL[dt.getUTCDay()];
  const thaiMonth = THAI_MONTHS_FULL[monthIdx];

  return {
    adYear,
    beYear,
    thaiFullDate: `วัน${weekdayName}ที่ ${day} ${thaiMonth} พ.ศ. ${beYear}`,
    thaiShortDate: `${day}/${monthIdx + 1}/${beYear}`,
    weekdayName,
  };
}

export function countBusinessDays(startIso: string, endIso: string, holidaysIso: string[] = []): {
  totalCalendarDays: number;
  businessDays: number;
  weekendDays: number;
  holidayWorkdaysSkipped: number;
} {
  let s = parseIsoDate(startIso);
  let e = parseIsoDate(endIso);
  if (s.getTime() > e.getTime()) {
    [s, e] = [e, s];
  }

  const holidaySet = new Set(holidaysIso.map((h) => h.trim()).filter(Boolean));
  let totalCalendarDays = 0;
  let businessDays = 0;
  let weekendDays = 0;
  let holidayWorkdaysSkipped = 0;

  const cursor = new Date(s.getTime());
  while (cursor.getTime() <= e.getTime()) {
    totalCalendarDays++;
    const dow = cursor.getUTCDay();
    const iso = cursor.toISOString().slice(0, 10);
    if (dow === 0 || dow === 6) {
      weekendDays++;
    } else if (holidaySet.has(iso)) {
      holidayWorkdaysSkipped++;
    } else {
      businessDays++;
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return {
    totalCalendarDays,
    businessDays,
    weekendDays,
    holidayWorkdaysSkipped,
  };
}

export function calculateAirconBtu(input: {
  widthM: number;
  lengthM: number;
  sunExposureFactor: number;
  occupants?: number;
}): {
  areaSqm: number;
  rawBtu: number;
  recommendedBtu: number;
} {
  const areaSqm = Math.max(1, input.widthM) * Math.max(1, input.lengthM);
  const extraOccupants = Math.max(0, Math.floor(input.occupants ?? 2) - 2);
  const rawBtu = Math.round(areaSqm * input.sunExposureFactor + extraOccupants * 600);
  const standardSizes = [9000, 12000, 15000, 18000, 24000, 30000, 36000, 48000, 60000];
  const recommendedBtu = standardSizes.find((s) => s >= rawBtu) ?? Math.ceil(rawBtu / 6000) * 6000;
  return { areaSqm, rawBtu, recommendedBtu };
}

export function calculateElectricityCost(input: {
  watts: number;
  hoursPerDay: number;
  daysPerMonth: number;
  ratePerUnit: number;
}): {
  dailyUnits: number;
  monthlyUnits: number;
  monthlyCost: number;
  yearlyCost: number;
} {
  const kw = Math.max(0, input.watts) / 1000;
  const dailyUnits = kw * Math.max(0, input.hoursPerDay);
  const monthlyUnits = dailyUnits * Math.max(0, input.daysPerMonth);
  const monthlyCost = monthlyUnits * Math.max(0, input.ratePerUnit);
  return {
    dailyUnits,
    monthlyUnits,
    monthlyCost,
    yearlyCost: monthlyCost * 12,
  };
}

export function calculateFuelTripCost(input: {
  distanceKm: number;
  consumptionKmPerLiter: number;
  fuelPricePerLiter: number;
  tollFees?: number;
  passengers?: number;
}): {
  litersUsed: number;
  fuelCost: number;
  totalTripCost: number;
  costPerKm: number;
  perPerson: number;
} {
  const dist = Math.max(0, input.distanceKm);
  const kml = Math.max(0.1, input.consumptionKmPerLiter);
  const price = Math.max(0, input.fuelPricePerLiter);
  const tolls = Math.max(0, input.tollFees ?? 0);
  const pax = Math.max(1, Math.floor(input.passengers ?? 1));

  const litersUsed = dist / kml;
  const fuelCost = litersUsed * price;
  const totalTripCost = fuelCost + tolls;
  return {
    litersUsed,
    fuelCost,
    totalTripCost,
    costPerKm: dist > 0 ? fuelCost / dist : 0,
    perPerson: totalTripCost / pax,
  };
}

export function calculateTileCount(input: {
  areaWidthM: number;
  areaLengthM: number;
  tileWidthCm: number;
  tileLengthCm: number;
  wastePercent: number;
  tilesPerBox: number;
}): {
  areaSqm: number;
  tileAreaSqm: number;
  exactTiles: number;
  tilesWithWaste: number;
  boxesNeeded: number;
} {
  const areaSqm = Math.max(0, input.areaWidthM) * Math.max(0, input.areaLengthM);
  const tileAreaSqm = (Math.max(1, input.tileWidthCm) / 100) * (Math.max(1, input.tileLengthCm) / 100);
  const exactTiles = areaSqm / tileAreaSqm;
  const tilesWithWaste = Math.ceil(exactTiles * (1 + Math.max(0, input.wastePercent) / 100));
  const boxesNeeded = Math.ceil(tilesWithWaste / Math.max(1, Math.floor(input.tilesPerBox)));
  return { areaSqm, tileAreaSqm, exactTiles, tilesWithWaste, boxesNeeded };
}

export function calculateWaterIntakeMl(weightKg: number, exerciseMinutesPerDay: number): {
  totalMl: number;
  liters: number;
  glasses250Ml: number;
} {
  const baseMl = Math.max(1, weightKg) * 33;
  const exerciseBonus = (Math.max(0, exerciseMinutesPerDay) / 30) * 350;
  const totalMl = Math.round(baseMl + exerciseBonus);
  return {
    totalMl,
    liters: totalMl / 1000,
    glasses250Ml: Math.ceil(totalMl / 250),
  };
}

export function calculatePregnancyDueDate(lmpIso: string, referenceIso?: string): {
  dueDateIso: string;
  gestationalWeeks: number;
  gestationalDaysRemainder: number;
  trimester: 1 | 2 | 3;
} {
  const lmp = parseIsoDate(lmpIso);
  const due = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
  const ref = referenceIso ? parseIsoDate(referenceIso) : new Date();
  const refUtc = Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth(), ref.getUTCDate());
  const elapsedDays = Math.max(0, Math.round((refUtc - lmp.getTime()) / (24 * 60 * 60 * 1000)));
  const gestationalWeeks = Math.floor(elapsedDays / 7);
  const gestationalDaysRemainder = elapsedDays % 7;
  const trimester: 1 | 2 | 3 = gestationalWeeks < 14 ? 1 : gestationalWeeks < 28 ? 2 : 3;

  return {
    dueDateIso: due.toISOString().slice(0, 10),
    gestationalWeeks,
    gestationalDaysRemainder,
    trimester,
  };
}

export function calculateBodyFatUsNavy(input: {
  gender: 'male' | 'female';
  heightCm: number;
  neckCm: number;
  waistCm: number;
  hipCm?: number;
}): {
  bodyFatPercent: number;
  idealWeightMinKg: number;
  idealWeightMaxKg: number;
} {
  const h = Math.max(50, input.heightCm);
  const neck = Math.max(10, input.neckCm);
  const waist = Math.max(20, input.waistCm);
  const hip = Math.max(20, input.hipCm ?? 90);

  let bodyFatPercent = 0;
  if (input.gender === 'male') {
    const diff = Math.max(1, waist - neck);
    bodyFatPercent = 495 / (1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(h)) - 450;
  } else {
    const sum = Math.max(1, waist + hip - neck);
    bodyFatPercent = 495 / (1.29579 - 0.35004 * Math.log10(sum) + 0.221 * Math.log10(h)) - 450;
  }

  const heightM = h / 100;
  // Asian healthy BMI range 18.5 - 22.9
  const idealWeightMinKg = 18.5 * heightM * heightM;
  const idealWeightMaxKg = 22.9 * heightM * heightM;

  return {
    bodyFatPercent: Math.max(2, Math.min(70, bodyFatPercent)),
    idealWeightMinKg,
    idealWeightMaxKg,
  };
}
