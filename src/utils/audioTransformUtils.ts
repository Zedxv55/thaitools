import { encodeWavPcm16 } from './mediaUtils';

/** Mix mono or multi-channel Float32 arrays into mono */
export function mixChannelsToMono(channels: Float32Array[]): Float32Array {
  if (channels.length === 0) return new Float32Array(0);
  if (channels.length === 1) return channels[0].slice();
  const len = channels[0].length;
  const out = new Float32Array(len);
  const count = channels.length;
  for (let i = 0; i < len; i++) {
    let sum = 0;
    for (let ch = 0; ch < count; ch++) {
      sum += channels[ch][i] ?? 0;
    }
    out[i] = sum / count;
  }
  return out;
}

/** Trim mono Float32 samples by start/end seconds with optional linear fade-in/out */
export function trimAudioSamples(
  samples: Float32Array,
  sampleRate: number,
  startSec: number,
  endSec: number,
  fadeMs = 20,
): Float32Array {
  if (samples.length === 0 || sampleRate <= 0) return new Float32Array(0);
  const startIdx = Math.max(0, Math.min(samples.length, Math.floor(Math.max(0, startSec) * sampleRate)));
  const endIdx = Math.max(startIdx, Math.min(samples.length, Math.floor(Math.max(startSec, endSec) * sampleRate)));
  const sliced = samples.slice(startIdx, endIdx);
  const fadeSamples = Math.min(Math.floor((fadeMs / 1000) * sampleRate), Math.floor(sliced.length / 2));
  if (fadeSamples > 0) {
    for (let i = 0; i < fadeSamples; i++) {
      const gain = i / fadeSamples;
      sliced[i] *= gain;
      sliced[sliced.length - 1 - i] *= gain;
    }
  }
  return sliced;
}

/** Resample mono audio samples cleanly using linear interpolation for speed/pitch adjustment */
export function resampleAudioSpeed(samples: Float32Array, speedMultiplier: number): Float32Array {
  const safeSpeed = Math.max(0.25, Math.min(4.0, speedMultiplier));
  if (samples.length === 0) return new Float32Array(0);
  if (Math.abs(safeSpeed - 1.0) < 0.001) return samples.slice();
  const outLen = Math.max(1, Math.floor(samples.length / safeSpeed));
  const out = new Float32Array(outLen);
  for (let i = 0; i < outLen; i++) {
    const srcPos = i * safeSpeed;
    const idx = Math.floor(srcPos);
    const frac = srcPos - idx;
    const s0 = samples[idx] ?? 0;
    const s1 = samples[Math.min(samples.length - 1, idx + 1)] ?? s0;
    out[i] = s0 + (s1 - s0) * frac;
  }
  return out;
}

/** Resample a mono buffer from one sampleRate to targetSampleRate */
export function resampleSampleRate(
  samples: Float32Array,
  fromRate: number,
  toRate: number,
): Float32Array {
  if (fromRate === toRate || fromRate <= 0 || toRate <= 0) return samples.slice();
  return resampleAudioSpeed(samples, fromRate / toRate);
}

/** Concatenate multiple mono tracks with optional silence gap (seconds) */
export function concatAudioClips(
  clips: Float32Array[],
  sampleRate: number,
  gapSeconds = 0.25,
): Float32Array {
  if (clips.length === 0) return new Float32Array(0);
  const gapLen = Math.max(0, Math.round(gapSeconds * sampleRate));
  const totalLen =
    clips.reduce((sum, c) => sum + c.length, 0) + Math.max(0, clips.length - 1) * gapLen;
  const out = new Float32Array(totalLen);
  let cursor = 0;
  clips.forEach((clip, idx) => {
    out.set(clip, cursor);
    cursor += clip.length;
    if (idx < clips.length - 1) {
      cursor += gapLen;
    }
  });
  return out;
}

/** Normalize audio peak amplitude smoothly without clipping */
export function normalizeAudioPeak(samples: Float32Array, targetPeak = 0.92): Float32Array {
  let maxAbs = 0;
  for (let i = 0; i < samples.length; i++) {
    const a = Math.abs(samples[i]);
    if (a > maxAbs) maxAbs = a;
  }
  if (maxAbs < 1e-6) return samples.slice();
  const gain = Math.min(8, targetPeak / maxAbs);
  const out = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    out[i] = Math.max(-1, Math.min(1, samples[i] * gain));
  }
  return out;
}

export function buildWavBlobFromMono(samples: Float32Array, sampleRate: number): Blob {
  const bytes = encodeWavPcm16(samples, sampleRate, 1);
  return new Blob([bytes.slice().buffer], { type: 'audio/wav' });
}

export function calculateDbfsFromSamples(samples: Float32Array): { rmsDbfs: number; peakDbfs: number } {
  if (samples.length === 0) return { rmsDbfs: -100, peakDbfs: -100 };
  let sumSq = 0;
  let peak = 0;
  for (let i = 0; i < samples.length; i++) {
    const v = Math.abs(samples[i]);
    sumSq += v * v;
    if (v > peak) peak = v;
  }
  const rms = Math.sqrt(sumSq / samples.length);
  const rmsDbfs = rms > 1e-5 ? Math.round(20 * Math.log10(rms) * 10) / 10 : -100;
  const peakDbfs = peak > 1e-5 ? Math.round(20 * Math.log10(peak) * 10) / 10 : -100;
  return { rmsDbfs, peakDbfs };
}
