export type WaveformShape = 'sine' | 'square' | 'triangle' | 'sawtooth';
export type NoiseColor = 'white' | 'pink' | 'brown';

export const STANDARD_AUDIO_FREQUENCIES = [
  { hz: 100, label: '100 Hz — เสียงทุ้ม (Sub-Bass)' },
  { hz: 256, label: '256 Hz — โน้ต C กลาง (Scientific)' },
  { hz: 432, label: '432 Hz — เสียงผ่อนคลาย' },
  { hz: 440, label: '440 Hz — มาตรฐาน A4 Tuning' },
  { hz: 528, label: '528 Hz — โทนใสกังวาน' },
  { hz: 1000, label: '1,000 Hz — ทดสอบลำโพงอ้างอิง' },
  { hz: 4000, label: '4,000 Hz — ย่านเสียงแหลมกลาง' },
  { hz: 12000, label: '12,000 Hz — ทดสอบช่วงความถี่สูง' },
] as const;

export function clampFrequency(hz: number): number {
  if (!Number.isFinite(hz)) return 440;
  return Math.max(20, Math.min(20_000, Math.round(hz * 10) / 10));
}

export function calculateTapBpm(timestampsMs: readonly number[]): number | null {
  if (timestampsMs.length < 2) return null;
  const recent = timestampsMs.slice(-8);
  const intervals: number[] = [];
  for (let i = 1; i < recent.length; i++) {
    const diff = recent[i] - recent[i - 1];
    if (diff > 150 && diff < 3000) {
      intervals.push(diff);
    }
  }
  if (intervals.length === 0) return null;
  const avgMs = intervals.reduce((s, v) => s + v, 0) / intervals.length;
  return Math.max(30, Math.min(280, Math.round(60_000 / avgMs)));
}

export function bpmToIntervalMs(bpm: number): number {
  const safe = Math.max(30, Math.min(300, bpm || 120));
  return 60_000 / safe;
}

export function generateNoiseSamples(
  color: NoiseColor,
  sampleCount: number,
  seed = 42,
): Float32Array {
  const len = Math.max(1, Math.round(sampleCount));
  const out = new Float32Array(len);
  let s = seed >>> 0 || 1;
  const nextRand = () => {
    // Deterministic xorshift32
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 0xffffffff) * 2 - 1;
  };

  if (color === 'white') {
    for (let i = 0; i < len; i++) {
      out[i] = nextRand() * 0.45;
    }
    return out;
  }

  if (color === 'pink') {
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = nextRand();
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      const pink = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
      b6 = white * 0.115926;
      out[i] = Math.max(-1, Math.min(1, pink * 0.09));
    }
    return out;
  }

  // brown noise
  let lastOut = 0;
  for (let i = 0; i < len; i++) {
    const white = nextRand();
    lastOut = (lastOut + 0.02 * white) / 1.02;
    out[i] = Math.max(-1, Math.min(1, lastOut * 2.6));
  }
  return out;
}

export function extractWaveformPeaks(
  samples: Float32Array | number[],
  barCount: number,
): number[] {
  const count = Math.max(4, Math.min(1000, Math.round(barCount)));
  if (samples.length === 0) return new Array(count).fill(0);
  const blockSize = Math.max(1, Math.floor(samples.length / count));
  const peaks: number[] = [];
  let maxPeak = 0;
  for (let i = 0; i < count; i++) {
    const start = i * blockSize;
    const end = Math.min(samples.length, start + blockSize);
    let peak = 0;
    for (let j = start; j < end; j++) {
      const abs = Math.abs(samples[j]);
      if (abs > peak) peak = abs;
    }
    if (peak > maxPeak) maxPeak = peak;
    peaks.push(peak);
  }
  if (maxPeak === 0) return peaks;
  return peaks.map((p) => Math.round((p / maxPeak) * 1000) / 1000);
}
