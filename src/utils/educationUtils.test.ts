import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGpaAndGpax,
  scoreToThaiGrade,
  calculateStatistics,
  gcdMany,
  lcmMany,
  factorizePrime,
  solveQuadratic,
  toRomanNumeral,
  fromRomanNumeral,
  convertNumberBase,
  evaluateScientificExpression,
  validateThaiNationalId,
  validateThaiTaxId,
  cryptoRandomInt,
  cryptoShuffle,
} from './educationUtils.ts';

describe('educationUtils', () => {
  it('calculates GPA and cumulative GPAX accurately', () => {
    const res = calculateGpaAndGpax(
      [
        { credits: 3, gradePoint: 4.0 },
        { credits: 3, gradePoint: 3.0 },
      ],
      30,
      3.2,
    );
    assert.equal(res.semesterCredits, 6);
    assert.equal(res.semesterGpa, 3.5);
    assert.equal(res.cumulativeCredits, 36);
    assert.equal(res.cumulativeGpax, 3.25);
  });

  it('converts scores to standard Thai grades', () => {
    assert.equal(scoreToThaiGrade(85).grade, 'A');
    assert.equal(scoreToThaiGrade(75).grade, 'B+');
    assert.equal(scoreToThaiGrade(49.9).grade, 'F');
  });

  it('computes descriptive statistics', () => {
    const s = calculateStatistics([2, 4, 4, 4, 5, 5, 7, 9]);
    assert.equal(s.count, 8);
    assert.equal(s.mean, 5);
    assert.equal(s.median, 4.5);
    assert.deepEqual(s.modes, [4]);
    assert.equal(s.populationStdDev, 2);
  });

  it('computes GCD, LCM, and prime factorization', () => {
    assert.equal(gcdMany([12, 18, 24]), 6);
    assert.equal(lcmMany([4, 6, 8]), 24);
    const f = factorizePrime(360);
    assert.equal(f.formatted, '2^3 × 3^2 × 5');
    assert.equal(f.isPrime, false);
    assert.equal(factorizePrime(97).isPrime, true);
  });

  it('solves real and complex quadratic equations', () => {
    const r2 = solveQuadratic(1, -5, 6);
    assert.equal(r2.kind, 'two-real');
    assert.deepEqual(r2.realRoots, [3, 2]);

    const r1 = solveQuadratic(1, -4, 4);
    assert.equal(r1.kind, 'one-real');
    assert.deepEqual(r1.realRoots, [2]);

    const c = solveQuadratic(1, 0, 4);
    assert.equal(c.kind, 'complex');
    assert.deepEqual(c.rootsText, ['x₁ = 0 + 2i', 'x₂ = 0 - 2i']);
  });

  it('converts Roman numerals and number bases safely', () => {
    assert.equal(toRomanNumeral(2026), 'MMXXVI');
    assert.equal(fromRomanNumeral('MCMXCIV'), 1994);
    assert.throws(() => fromRomanNumeral('IIII'));

    const b = convertNumberBase('FF', 16);
    assert.deepEqual(b, { bin: '11111111', oct: '377', dec: '255', hex: 'FF' });
  });

  it('evaluates scientific expressions without eval', () => {
    assert.equal(evaluateScientificExpression('2 + 3 * 4^2'), 50);
    assert.equal(evaluateScientificExpression('sin(30) + cos(60)', 'deg'), 1);
    assert.equal(evaluateScientificExpression('sqrt(144) + log(100) + 5!'), 134);
    assert.equal(evaluateScientificExpression('2(3 + 4)'), 14);
    assert.throws(() => evaluateScientificExpression('10 / 0'));
  });

  it('validates Thai National ID and Tax ID Mod-11 checksums', () => {
    // Construct valid Mod-11 13-digit ID: 1-1007-00123-45-?
    const prefix12 = '110070012345';
    let sum = 0;
    for (let i = 0; i < 12; i++) sum += Number(prefix12[i]) * (13 - i);
    const check = (11 - (sum % 11)) % 10;
    const validId = prefix12 + String(check);
    const wrongId = prefix12 + String((check + 1) % 10);

    assert.equal(validateThaiNationalId(validId).validChecksum, true);
    assert.equal(validateThaiNationalId(wrongId).validChecksum, false);

    // Valid company tax ID starting 01055...
    const tax12 = '010556000123';
    let tSum = 0;
    for (let i = 0; i < 12; i++) tSum += Number(tax12[i]) * (13 - i);
    const tCheck = (11 - (tSum % 11)) % 10;
    const taxRes = validateThaiTaxId(tax12 + String(tCheck));
    assert.equal(taxRes.validChecksum, true);
    assert.ok(taxRes.entityTypeLabel.includes('บริษัทจำกัด'));
  });

  it('generates unbiased crypto random picks and shuffles', () => {
    for (let i = 0; i < 20; i++) {
      const r = cryptoRandomInt(1, 6);
      assert.ok(r >= 1 && r <= 6);
    }
    const shuffled = cryptoShuffle([1, 2, 3, 4, 5]);
    assert.deepEqual([...shuffled].sort((a, b) => a - b), [1, 2, 3, 4, 5]);
  });
});
