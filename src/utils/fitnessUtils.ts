export interface HrZone {
  zone: number;
  name: string;
  minPct: number;
  maxPct: number;
  minBpm: number;
  maxBpm: number;
  benefit: string;
}

/** Karvonen formula using Tanaka HRmax = 208 - 0.7 * age */
export function calculateHrZones(age: number, restingHr: number): {
  maxHr: number;
  hrReserve: number;
  zones: HrZone[];
} {
  const safeAge = Math.max(10, Math.min(100, age));
  const safeRest = Math.max(35, Math.min(120, restingHr));
  const maxHr = Math.round(208 - 0.7 * safeAge);
  const hrReserve = Math.max(20, maxHr - safeRest);

  const defs = [
    { zone: 1, name: 'Zone 1 (วอร์มอัพ / ฟื้นตัว)', minPct: 50, maxPct: 60, benefit: 'ฟื้นฟูกล้ามเนื้อและระบบไหลเวียนเลือด' },
    { zone: 2, name: 'Zone 2 (เผาผลาญไขมัน / แอโรบิกพื้นฐาน)', minPct: 60, maxPct: 70, benefit: 'สร้างความอึด ฐานไมโทคอนเดรีย และดึงไขมันมาใช้สูง' },
    { zone: 3, name: 'Zone 3 (Tempo / แอโรบิกเข้มข้น)', minPct: 70, maxPct: 80, benefit: 'พัฒนาความทนทานหัวใจ-ปอดและเพซวิ่งต่อเนื่อง' },
    { zone: 4, name: 'Zone 4 (Threshold)', minPct: 80, maxPct: 90, benefit: 'ยกระดับ Lactate Threshold และความเร็วแข่ง' },
    { zone: 5, name: 'Zone 5 (VO2max / Anaerobic)', minPct: 90, maxPct: 100, benefit: 'สปรินต์ระยะสั้น เพิ่มขีดจำกัดสูงสุดของหัวใจ' },
  ];

  const zones = defs.map((d) => ({
    ...d,
    minBpm: Math.round(safeRest + hrReserve * (d.minPct / 100)),
    maxBpm: Math.round(safeRest + hrReserve * (d.maxPct / 100)),
  }));

  return { maxHr, hrReserve, zones };
}

/** Epley, Brzycki, and Lombardi 1RM estimators */
export function calculateOneRepMax(weightKg: number, reps: number): {
  epley: number;
  brzycki: number;
  average: number;
  percentages: Array<{ pct: number; weight: number }>;
} {
  const w = Math.max(0, weightKg);
  const r = Math.max(1, Math.min(30, Math.round(reps)));
  if (r === 1) {
    const pcts = [100, 95, 90, 85, 80, 75, 70, 65, 60].map((pct) => ({
      pct,
      weight: Math.round((w * pct) / 100 * 10) / 10,
    }));
    return { epley: w, brzycki: w, average: w, percentages: pcts };
  }
  const epley = Math.round(w * (1 + r / 30) * 10) / 10;
  const brzycki = Math.round((w * (36 / (37 - Math.min(36, r)))) * 10) / 10;
  const average = Math.round(((epley + brzycki) / 2) * 10) / 10;
  const percentages = [100, 95, 90, 85, 80, 75, 70, 65, 60].map((pct) => ({
    pct,
    weight: Math.round(((average * pct) / 100) * 10) / 10,
  }));
  return { epley, brzycki, average, percentages };
}

/** Pace & Riegel Race Time Predictor: T2 = T1 * (D2/D1)^1.06 */
export function calculateRunningPaceAndPredictions(distanceKm: number, totalMinutes: number): {
  paceMinPerKm: number;
  speedKmh: number;
  predictions: Array<{ label: string; distanceKm: number; predictedMinutes: number }>;
} {
  const dist = Math.max(0.1, distanceKm);
  const mins = Math.max(0.1, totalMinutes);
  const paceMinPerKm = mins / dist;
  const speedKmh = Math.round((dist / (mins / 60)) * 100) / 100;
  const races = [
    { label: 'Fun Run 5K', distanceKm: 5 },
    { label: 'Mini Marathon 10K', distanceKm: 10 },
    { label: 'Half Marathon 21.1K', distanceKm: 21.0975 },
    { label: 'Full Marathon 42.2K', distanceKm: 42.195 },
  ];
  const predictions = races.map((race) => ({
    ...race,
    predictedMinutes: Math.round(mins * Math.pow(race.distanceKm / dist, 1.06) * 10) / 10,
  }));
  return { paceMinPerKm, speedKmh, predictions };
}

/** Cooper 12-Minute Run Test: VO2max = (distanceM - 504.9) / 44.73 */
export function calculateCooperVo2Max(distanceMeters12Min: number): {
  vo2Max: number;
  level: string;
} {
  const d = Math.max(600, distanceMeters12Min);
  const vo2Max = Math.round(((d - 504.9) / 44.73) * 10) / 10;
  let level = 'ปานกลาง (Fair)';
  if (vo2Max >= 55) level = 'ยอดเยี่ยมระดับนักกีฬา (Superior)';
  else if (vo2Max >= 45) level = 'ดีมาก (Excellent)';
  else if (vo2Max >= 38) level = 'ดี (Good)';
  else if (vo2Max < 30) level = 'ต่ำกว่าเกณฑ์ — ควรเริ่มเดินเร็ว/แอโรบิกสม่ำเสมอ';
  return { vo2Max, level };
}

export function calculateMacroSplit(
  calories: number,
  goal: 'fat-loss' | 'maintenance' | 'muscle-gain',
): {
  proteinG: number;
  carbsG: number;
  fatG: number;
  ratios: { proteinPct: number; carbsPct: number; fatPct: number };
} {
  const kcal = Math.max(800, calories);
  const ratios =
    goal === 'fat-loss'
      ? { proteinPct: 35, carbsPct: 35, fatPct: 30 }
      : goal === 'muscle-gain'
        ? { proteinPct: 30, carbsPct: 45, fatPct: 25 }
        : { proteinPct: 25, carbsPct: 45, fatPct: 30 };

  return {
    proteinG: Math.round((kcal * (ratios.proteinPct / 100)) / 4),
    carbsG: Math.round((kcal * (ratios.carbsPct / 100)) / 4),
    fatG: Math.round((kcal * (ratios.fatPct / 100)) / 9),
    ratios,
  };
}

export const MET_ACTIVITIES = [
  { id: 'walk-brisk', label: 'เดินเร็ว (5.5 กม./ชม.)', met: 4.3 },
  { id: 'run-easy', label: 'วิ่งจ็อกกิ้งเบา ๆ (8 กม./ชม.)', met: 8.3 },
  { id: 'run-tempo', label: 'วิ่งเร็ว (11 กม./ชม.)', met: 11.0 },
  { id: 'cycling-mod', label: 'ปั่นจักรยานปานกลาง', met: 6.8 },
  { id: 'swimming', label: 'ว่ายน้ำต่อเนื่องปานกลาง', met: 7.0 },
  { id: 'muay-thai', label: 'ชกมวยไทย / เตะเป้าซ้อมจริง', met: 9.5 },
  { id: 'badminton', label: 'แบดมินตันแข่งขัน', met: 7.0 },
  { id: 'weight-training', label: 'เวทเทรนนิง (Strength)', met: 5.0 },
  { id: 'yoga', label: 'โยคะ / ยืดเหยียด', met: 3.0 },
] as const;

export function calculateMetCalories(weightKg: number, met: number, minutes: number): number {
  // Standard ACSM MET equation: kcal = MET * 3.5 * weightKg / 200 * minutes
  return Math.round(((met * 3.5 * Math.max(1, weightKg)) / 200) * Math.max(1, minutes));
}

/** Lean Body Mass via Boer, James, and Hume equations */
export function calculateLeanBodyMass(
  weightKg: number,
  heightCm: number,
  sex: 'male' | 'female',
): {
  boer: number;
  hume: number;
  average: number;
  bodyFatPctEst: number;
} {
  const w = Math.max(25, weightKg);
  const h = Math.max(100, heightCm);
  const boer =
    sex === 'male' ? 0.407 * w + 0.267 * h - 19.2 : 0.252 * w + 0.473 * h - 48.3;
  const hume =
    sex === 'male' ? 0.3281 * w + 0.33929 * h - 29.5336 : 0.29569 * w + 0.41813 * h - 43.2933;
  const avg = Math.max(1, (boer + hume) / 2);
  const bodyFatPctEst = Math.max(2, Math.min(70, ((w - avg) / w) * 100));
  return {
    boer: Math.round(boer * 10) / 10,
    hume: Math.round(hume * 10) / 10,
    average: Math.round(avg * 10) / 10,
    bodyFatPctEst: Math.round(bodyFatPctEst * 10) / 10,
  };
}

export function calculateStepsMetrics(steps: number, heightCm: number, weightKg: number): {
  strideMeters: number;
  distanceKm: number;
  caloriesKcal: number;
  estimatedMinutes: number;
} {
  const strideMeters = Math.round(Math.max(120, heightCm) * 0.00414 * 100) / 100;
  const distanceKm = Math.round(((Math.max(0, steps) * strideMeters) / 1000) * 100) / 100;
  const caloriesKcal = Math.round(distanceKm * Math.max(30, weightKg) * 0.72);
  const estimatedMinutes = Math.round(Math.max(0, steps) / 100);
  return { strideMeters, distanceKm, caloriesKcal, estimatedMinutes };
}

export const THAI_CAFFEINE_ITEMS = [
  { id: 'espresso-shot', label: 'เอสเปรสโซ 1 ช็อต (65 มก.)', mg: 65 },
  { id: 'americano-iced', label: 'อเมริกาโน่เย็น 16 ออนซ์ / 2 ช็อต (130 มก.)', mg: 130 },
  { id: 'thai-tea', label: 'ชาไทย / ชาเย็น 1 แก้ว (55 มก.)', mg: 55 },
  { id: 'matcha', label: 'มัทฉะลาเต้ (70 มก.)', mg: 70 },
  { id: 'energy-drink', label: 'เครื่องดื่มชูกำลัง 150 มล. (50 มก.)', mg: 50 },
  { id: 'can-coffee', label: 'กาแฟกระป๋องสำเร็จรูป (110 มก.)', mg: 110 },
] as const;
