const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export interface PitchDetectionResult {
  hz: number;
  noteName: string;
  octave: number;
  centsOff: number;
}

/**
 * ตรวจจับความถี่หลัก (Fundamental Frequency) ด้วย Autocorrelation จากสัญญาณเสียง Time-Domain
 */
export function autoDetectPitchHz(buffer: Float32Array, sampleRate: number): number | null {
  const size = buffer.length;
  if (size < 32 || sampleRate <= 0) return null;

  let rms = 0;
  for (let i = 0; i < size; i++) {
    rms += buffer[i] * buffer[i];
  }
  rms = Math.sqrt(rms / size);
  if (rms < 0.01) return null;

  const minLag = Math.floor(sampleRate / 1200);
  const maxLag = Math.min(Math.floor(size / 2), Math.ceil(sampleRate / 55));
  if (maxLag <= minLag) return null;

  const corrs = new Float32Array(maxLag + 1);
  let globalMax = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < size - lag; i++) {
      const a = buffer[i];
      const b = buffer[i + lag];
      corr += a * b;
      normA += a * a;
      normB += b * b;
    }
    const denom = Math.sqrt(normA * normB);
    const val = denom > 0 ? corr / denom : 0;
    corrs[lag] = val;
    if (val > globalMax) globalMax = val;
  }

  if (globalMax < 0.72) return null;

  // Pick the first local peak that reaches at least 92% of globalMax (avoids octave/subharmonic jumps)
  const threshold = globalMax * 0.92;
  let bestLag = -1;
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    if (corrs[lag] >= threshold && corrs[lag] >= corrs[lag - 1] && corrs[lag] >= corrs[lag + 1]) {
      bestLag = lag;
      break;
    }
  }
  if (bestLag <= 0) return null;

  // Parabolic interpolation for sub-sample precision
  const y1 = corrs[bestLag - 1];
  const y2 = corrs[bestLag];
  const y3 = corrs[bestLag + 1];
  const shiftDenom = 2 * (y1 - 2 * y2 + y3);
  const shift = shiftDenom !== 0 ? (y1 - y3) / shiftDenom : 0;
  const refinedLag = Math.max(minLag, bestLag + Math.max(-0.5, Math.min(0.5, shift)));

  return Number((sampleRate / refinedLag).toFixed(2));
}

export function frequencyToMusicalNote(hz: number, a4Hz = 440): PitchDetectionResult {
  const safeHz = Math.max(16, hz);
  const midiFloat = 12 * Math.log2(safeHz / a4Hz) + 69;
  const nearestMidi = Math.round(midiFloat);
  const centsOff = Math.round((midiFloat - nearestMidi) * 100);
  const noteName = NOTE_NAMES[((nearestMidi % 12) + 12) % 12];
  const octave = Math.floor(nearestMidi / 12) - 1;
  return { hz: Number(safeHz.toFixed(2)), noteName, octave, centsOff };
}

export function calculateTypingStats(target: string, typed: string, elapsedMs: number): {
  typedChars: number;
  correctChars: number;
  accuracyPercent: number;
  wpm: number;
  cpm: number;
  completed: boolean;
} {
  const len = typed.length;
  let correctChars = 0;
  const minLen = Math.min(target.length, len);
  for (let i = 0; i < minLen; i++) {
    if (typed[i] === target[i]) correctChars++;
  }
  const accuracyPercent = len > 0 ? Number(((correctChars / len) * 100).toFixed(1)) : 100;
  const minutes = Math.max(elapsedMs / 60_000, 1 / 60);
  const cpm = len > 0 ? Math.round(correctChars / minutes) : 0;
  const wpm = len > 0 ? Math.round(correctChars / 5 / minutes) : 0;
  const completed = target.length > 0 && typed.length >= target.length;
  return { typedChars: len, correctChars, accuracyPercent, wpm, cpm, completed };
}

export function calculateRoomPaintWallpaper(params: {
  roomLengthM: number;
  roomWidthM: number;
  wallHeightM: number;
  doorsCount: number;
  windowsCount: number;
  coats: number;
  coverageSqmPerLiter?: number;
  wallpaperRollSqm?: number;
}): {
  grossWallAreaSqm: number;
  openingsAreaSqm: number;
  netPaintAreaSqm: number;
  litersNeeded: number;
  gallons378L: number;
  wallpaperRollsNeeded: number;
} {
  const perimeter = 2 * (Math.max(0.5, params.roomLengthM) + Math.max(0.5, params.roomWidthM));
  const grossWallAreaSqm = perimeter * Math.max(1, params.wallHeightM);
  const openingsAreaSqm =
    Math.max(0, params.doorsCount) * 1.8 + Math.max(0, params.windowsCount) * 1.44;
  const netPaintAreaSqm = Math.max(0, grossWallAreaSqm - openingsAreaSqm);
  const cov = Math.max(1, params.coverageSqmPerLiter ?? 10);
  const coats = Math.max(1, params.coats);
  const litersNeeded = Number(((netPaintAreaSqm * coats) / cov).toFixed(2));
  const gallons378L = Math.ceil(litersNeeded / 3.785);
  const rollArea = Math.max(1, params.wallpaperRollSqm ?? 5.3);
  const wallpaperRollsNeeded = Math.ceil((netPaintAreaSqm * 1.1) / rollArea); // +10% pattern match waste

  return {
    grossWallAreaSqm: Number(grossWallAreaSqm.toFixed(2)),
    openingsAreaSqm: Number(openingsAreaSqm.toFixed(2)),
    netPaintAreaSqm: Number(netPaintAreaSqm.toFixed(2)),
    litersNeeded,
    gallons378L,
    wallpaperRollsNeeded,
  };
}

function calcMonthlyAnnuity(principal: number, annualRatePct: number, months: number): number {
  if (months <= 0 || principal <= 0) return 0;
  const r = Math.max(0, annualRatePct) / 100 / 12;
  if (r === 0) return principal / months;
  const factor = Math.pow(1 + r, months);
  return (principal * r * factor) / (factor - 1);
}

export function compareLoanRefinance(params: {
  remainingPrincipal: number;
  remainingMonths: number;
  currentRatePercent: number;
  newRatePercent: number;
  newTermMonths: number;
  closingFeesBaht: number;
}): {
  currentMonthlyPayment: number;
  newMonthlyPayment: number;
  monthlyDifference: number;
  currentTotalInterest: number;
  newTotalInterest: number;
  grossInterestSaved: number;
  netSavingsAfterFees: number;
  breakEvenMonths: number | null;
} {
  const principal = Math.max(0, params.remainingPrincipal);
  const oldMonths = Math.max(1, Math.round(params.remainingMonths));
  const newMonths = Math.max(1, Math.round(params.newTermMonths));
  const fees = Math.max(0, params.closingFeesBaht);

  const curPay = calcMonthlyAnnuity(principal, params.currentRatePercent, oldMonths);
  const newPay = calcMonthlyAnnuity(principal, params.newRatePercent, newMonths);

  const curInt = curPay * oldMonths - principal;
  const newInt = newPay * newMonths - principal;
  const grossSaved = curInt - newInt;
  const netSavings = grossSaved - fees;

  // Approximate monthly interest saved in early months to compute fee break-even
  const oldFirstMonthInterest = principal * (params.currentRatePercent / 100 / 12);
  const newFirstMonthInterest = principal * (params.newRatePercent / 100 / 12);
  const monthlyInterestSaved = oldFirstMonthInterest - newFirstMonthInterest;
  const breakEvenMonths =
    fees === 0
      ? 0
      : monthlyInterestSaved > 0
        ? Math.ceil(fees / monthlyInterestSaved)
        : null;

  return {
    currentMonthlyPayment: Number(curPay.toFixed(2)),
    newMonthlyPayment: Number(newPay.toFixed(2)),
    monthlyDifference: Number((curPay - newPay).toFixed(2)),
    currentTotalInterest: Number(curInt.toFixed(2)),
    newTotalInterest: Number(newInt.toFixed(2)),
    grossInterestSaved: Number(grossSaved.toFixed(2)),
    netSavingsAfterFees: Number(netSavings.toFixed(2)),
    breakEvenMonths,
  };
}
