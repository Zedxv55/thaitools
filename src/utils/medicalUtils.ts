/**
 * Standard non-diagnostic clinical & laboratory reference equations.
 * Uses only internationally published adult clinical formulas; no drug/pediatric dosing.
 */

export function calculateMap(sbp: number, dbp: number): {
  map: number;
  pulsePressure: number;
  bpCategory: string;
} {
  const safeSbp = Math.max(0, sbp);
  const safeDbp = Math.max(0, dbp);
  const map = Math.round(((safeSbp + 2 * safeDbp) / 3) * 10) / 10;
  const pulsePressure = Math.round((safeSbp - safeDbp) * 10) / 10;
  let bpCategory = 'ความดันโลหิตอยู่ในเกณฑ์ปกติ (<120/80 mmHg)';
  if (safeSbp >= 180 || safeDbp >= 120) {
    bpCategory = 'ความดันสูงมากระดับวิกฤต (Hypertensive Crisis — ควรพบแพทย์ทันที)';
  } else if (safeSbp >= 140 || safeDbp >= 90) {
    bpCategory = 'ความดันโลหิตสูงระดับ 2 (Stage 2 Hypertension)';
  } else if (safeSbp >= 130 || safeDbp >= 80) {
    bpCategory = 'ความดันโลหิตสูงระดับ 1 (Stage 1 Hypertension)';
  } else if (safeSbp >= 120 && safeDbp < 80) {
    bpCategory = 'ความดันเริ่มสูงกว่าปกติ (Elevated)';
  }
  return { map, pulsePressure, bpCategory };
}

/**
 * CKD-EPI 2021 Race-Free Creatinine eGFR (mL/min/1.73 m^2).
 * Source: Inker LA et al., NEJM 2021.
 */
export function calculateEgfrCkdEpi2021(params: {
  creatinineMgDl: number;
  ageYears: number;
  sex: 'female' | 'male';
}): { egfr: number; stage: string; description: string } {
  const scr = Math.max(0.1, params.creatinineMgDl);
  const age = Math.max(18, Math.min(120, params.ageYears));
  const isFemale = params.sex === 'female';
  const kappa = isFemale ? 0.7 : 0.9;
  const alpha = isFemale ? -0.241 : -0.302;
  const sexFactor = isFemale ? 1.012 : 1.0;

  const ratio = scr / kappa;
  const minPart = Math.pow(Math.min(ratio, 1), alpha);
  const maxPart = Math.pow(Math.max(ratio, 1), -1.2);
  const egfr = Math.round(142 * minPart * maxPart * Math.pow(0.9938, age) * sexFactor * 10) / 10;

  let stage = 'G1';
  let description = 'การทำงานของไตปกติหรือสูง (≥ 90)';
  if (egfr < 15) {
    stage = 'G5';
    description = 'ไตวายระยะสุดท้าย (Kidney Failure < 15)';
  } else if (egfr < 30) {
    stage = 'G4';
    description = 'การทำงานของไตลดลงมาก (15–29)';
  } else if (egfr < 45) {
    stage = 'G3b';
    description = 'การทำงานของไตลดลงปานกลางถึงมาก (30–44)';
  } else if (egfr < 60) {
    stage = 'G3a';
    description = 'การทำงานของไตลดลงเล็กน้อยถึงปานกลาง (45–59)';
  } else if (egfr < 90) {
    stage = 'G2';
    description = 'การทำงานของไตลดลงเล็กน้อย (60–89)';
  }
  return { egfr, stage, description };
}

/** Payne formula: Corrected Ca = Measured Ca + 0.8 * (4.0 - Albumin g/dL) */
export function calculateCorrectedCalcium(measuredCaMgDl: number, albuminGDl: number): {
  correctedMgDl: number;
  correctedMmolL: number;
} {
  const correctedMgDl = Math.round((measuredCaMgDl + 0.8 * (4.0 - albuminGDl)) * 100) / 100;
  const correctedMmolL = Math.round((correctedMgDl * 0.2495) * 100) / 100;
  return { correctedMgDl, correctedMmolL };
}

export function calculateAnionGap(params: {
  na: number;
  cl: number;
  hco3: number;
  albuminGDl?: number;
}): {
  anionGap: number;
  albuminCorrectedGap: number;
  interpretation: string;
} {
  const anionGap = Math.round((params.na - (params.cl + params.hco3)) * 10) / 10;
  const alb = params.albuminGDl ?? 4.0;
  const albuminCorrectedGap = Math.round((anionGap + 2.5 * (4.0 - alb)) * 10) / 10;
  let interpretation = 'Anion Gap อยู่ในช่วงอ้างอิงปกติ (8–12 mEq/L)';
  if (albuminCorrectedGap > 12) {
    interpretation = 'สูงกว่าเกณฑ์ (>12 mEq/L — พบในภาวะ High Anion Gap Metabolic Acidosis)';
  } else if (albuminCorrectedGap < 6) {
    interpretation = 'ต่ำกว่าเกณฑ์ (<6 mEq/L)';
  }
  return { anionGap, albuminCorrectedGap, interpretation };
}

/** Parkland formula (reference): 4 mL * weightKg * tbsaPercent */
export function calculateParklandBurnFluid(weightKg: number, tbsaPercent: number): {
  total24hMl: number;
  first8hMl: number;
  first8hRateMlPerHr: number;
  next16hMl: number;
  next16hRateMlPerHr: number;
} {
  const safeW = Math.max(1, weightKg);
  const safeTbsa = Math.max(0, Math.min(100, tbsaPercent));
  const total24hMl = Math.round(4 * safeW * safeTbsa);
  const first8hMl = Math.round(total24hMl / 2);
  const next16hMl = total24hMl - first8hMl;
  return {
    total24hMl,
    first8hMl,
    first8hRateMlPerHr: Math.round((first8hMl / 8) * 10) / 10,
    next16hMl,
    next16hRateMlPerHr: Math.round((next16hMl / 16) * 10) / 10,
  };
}

/** Standard Holliday-Segar 4-2-1 baseline fluid maintenance reference */
export function calculateFluidMaintenance421(weightKg: number): {
  hourlyMl: number;
  dailyMl: number;
} {
  const w = Math.max(0, weightKg);
  let hourly = 0;
  if (w <= 10) hourly = w * 4;
  else if (w <= 20) hourly = 40 + (w - 10) * 2;
  else hourly = 60 + (w - 20) * 1;
  return {
    hourlyMl: Math.round(hourly * 10) / 10,
    dailyMl: Math.round(hourly * 24),
  };
}

/** ADAG Formula: eAG (mg/dL) = 28.7 * HbA1c - 46.7 */
export function hba1cToEag(hba1cPercent: number): {
  eagMgDl: number;
  eagMmolL: number;
  status: string;
} {
  const val = Math.max(3, Math.min(20, hba1cPercent));
  const eagMgDl = Math.round((28.7 * val - 46.7) * 10) / 10;
  const eagMmolL = Math.round((eagMgDl / 18.015) * 10) / 10;
  let status = 'เกณฑ์ปกติ (<5.7%)';
  if (val >= 6.5) status = 'ระดับที่เข้าเกณฑ์เบาหวานตามแนวทาง ADA (≥6.5%)';
  else if (val >= 5.7) status = 'ระดับเสี่ยงต่อภาวะเบาหวาน (Prediabetes 5.7–6.4%)';
  return { eagMgDl, eagMmolL, status };
}

export function calculatePackYears(cigarettesPerDay: number, yearsSmoked: number): {
  packYears: number;
  riskNote: string;
} {
  const packsPerDay = Math.max(0, cigarettesPerDay) / 20;
  const py = Math.round(packsPerDay * Math.max(0, yearsSmoked) * 10) / 10;
  const riskNote =
    py >= 20
      ? 'ตั้งแต่ 20 Pack-Years ขึ้นไป — ควรปรึกษาแพทย์เพื่อคัดกรองสุขภาพปอดตามเกณฑ์'
      : py > 0
        ? 'น้อยกว่า 20 Pack-Years — การหยุดสูบบุหรี่ช่วยลดความเสี่ยงโรคหัวใจและปอดอย่างต่อเนื่อง'
        : 'ไม่มีประวัติการสูบบุหรี่สะสม';
  return { packYears: py, riskNote };
}

export function calculateWaistHipRatio(
  waistCm: number,
  hipCm: number,
  heightCm: number,
  sex: 'male' | 'female',
): {
  whr: number;
  whtr: number;
  whrRisk: string;
  whtrRisk: string;
} {
  const whr = Math.round((waistCm / Math.max(1, hipCm)) * 100) / 100;
  const whtr = Math.round((waistCm / Math.max(1, heightCm)) * 100) / 100;
  const whrThreshold = sex === 'male' ? 0.9 : 0.85;
  const whrRisk =
    whr >= whrThreshold
      ? `เกินเกณฑ์ WHO (${sex === 'male' ? '≥0.90' : '≥0.85'}) — มีภาวะอ้วนลงพุงเพิ่มความเสี่ยงเมตาบอลิก`
      : 'อยู่ในเกณฑ์มาตรฐาน WHO';
  const whtrRisk =
    whtr >= 0.5
      ? 'รอบเอวเกินครึ่งหนึ่งของส่วนสูง (WHtR ≥ 0.50)'
      : 'รอบเอวน้อยกว่าครึ่งหนึ่งของส่วนสูง (WHtR < 0.50 — ดีมาก)';
  return { whr, whtr, whrRisk, whtrRisk };
}

export const CLINICAL_LAB_CONVERSIONS = [
  { id: 'glucose', label: 'Glucose (น้ำตาลในเลือด)', factorToSi: 0.0555, convUnit: 'mg/dL', siUnit: 'mmol/L' },
  { id: 'cholesterol', label: 'Total Cholesterol / LDL / HDL', factorToSi: 0.02586, convUnit: 'mg/dL', siUnit: 'mmol/L' },
  { id: 'triglyceride', label: 'Triglycerides (ไตรกลีเซอไรด์)', factorToSi: 0.01129, convUnit: 'mg/dL', siUnit: 'mmol/L' },
  { id: 'creatinine', label: 'Creatinine (ค่าการทำงานไต)', factorToSi: 88.4, convUnit: 'mg/dL', siUnit: 'µmol/L' },
  { id: 'uric', label: 'Uric Acid (กรดยูริก)', factorToSi: 59.48, convUnit: 'mg/dL', siUnit: 'µmol/L' },
  { id: 'bilirubin', label: 'Total Bilirubin', factorToSi: 17.104, convUnit: 'mg/dL', siUnit: 'µmol/L' },
  { id: 'hemoglobin', label: 'Hemoglobin (ความเข้มข้นเลือด)', factorToSi: 10, convUnit: 'g/dL', siUnit: 'g/L' },
] as const;

export function convertClinicalLabValue(
  testId: (typeof CLINICAL_LAB_CONVERSIONS)[number]['id'],
  value: number,
  direction: 'conv-to-si' | 'si-to-conv',
): number {
  const item = CLINICAL_LAB_CONVERSIONS.find((t) => t.id === testId) ?? CLINICAL_LAB_CONVERSIONS[0];
  const res = direction === 'conv-to-si' ? value * item.factorToSi : value / item.factorToSi;
  return Math.round(res * 100) / 100;
}
