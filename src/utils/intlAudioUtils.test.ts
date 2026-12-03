import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateDbfsFromSamples,
  concatAudioClips,
  mixChannelsToMono,
  normalizeAudioPeak,
  resampleAudioSpeed,
  trimAudioSamples,
} from './audioTransformUtils';
import {
  calculateSchengenDays,
  checkPassportValidity,
  convertCookingVolume,
  convertShoeSizesFromCm,
  findMeetingOverlapSlots,
  formatE164PhoneNumber,
  toNatoPhonetic,
  WORLD_MEETING_CITIES,
} from './internationalUtils';

test('audioTransformUtils trim, speed resample, concat, and dBFS calculations', () => {
  const sampleRate = 1000;
  const mono = new Float32Array(2000).fill(0.5);
  const trimmed = trimAudioSamples(mono, sampleRate, 0.5, 1.5, 0);
  assert.equal(trimmed.length, 1000);

  const fast = resampleAudioSpeed(trimmed, 2.0);
  assert.equal(fast.length, 500);

  const merged = concatAudioClips([trimmed, fast], sampleRate, 0.5);
  assert.equal(merged.length, 1000 + 500 + 500);

  const mixed = mixChannelsToMono([new Float32Array([0.4, -0.4]), new Float32Array([0.8, 0.0])]);
  assert.ok(Math.abs(mixed[0] - 0.6) < 1e-5);
  assert.ok(Math.abs(mixed[1] - -0.2) < 1e-5);

  const normalized = normalizeAudioPeak(new Float32Array([0.25, -0.5]), 0.9);
  assert.ok(Math.abs(normalized[1] - -0.9) < 1e-5);

  const meter = calculateDbfsFromSamples(new Float32Array([1, -1, 1, -1]));
  assert.equal(meter.peakDbfs, 0);
});

test('internationalUtils calculators work accurately', () => {
  const slots = findMeetingOverlapSlots([WORLD_MEETING_CITIES[0], WORLD_MEETING_CITIES[1]], 9, 18);
  assert.equal(slots.length, 24);
  assert.ok(slots.some((s) => s.allInWorkHours));

  const shoe = convertShoeSizesFromCm(26);
  assert.equal(shoe.eu, 42);

  const nato = toNatoPhonetic('AB9');
  assert.equal(nato[0].word, 'Alpha');
  assert.equal(nato[1].word, 'Bravo');
  assert.equal(nato[2].word, 'Niner');

  const validPass = checkPassportValidity('2027-10-01', '2026-12-20', 6);
  assert.equal(validPass.isValid, true);
  const expiredSoonPass = checkPassportValidity('2027-02-01', '2026-12-20', 6);
  assert.equal(expiredSoonPass.isValid, false);

  const schengen = calculateSchengenDays(
    [{ entryIso: '2026-06-01', exitIso: '2026-06-10' }],
    '2026-07-01',
  );
  assert.equal(schengen.usedDays, 10);
  assert.equal(schengen.remainingDays, 80);

  assert.equal(convertCookingVolume(1, 'tbsp', 'tsp'), 3);
  assert.equal(formatE164PhoneNumber('081-234-5678', '+66').e164, '+66812345678');
});
