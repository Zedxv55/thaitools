import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAnionGap,
  calculateCorrectedCalcium,
  calculateEgfrCkdEpi2021,
  calculateFluidMaintenance421,
  calculateMap,
  calculatePackYears,
  calculateParklandBurnFluid,
  calculateWaistHipRatio,
  convertClinicalLabValue,
  hba1cToEag,
} from './medicalUtils';
import {
  calculateCooperVo2Max,
  calculateHrZones,
  calculateLeanBodyMass,
  calculateMacroSplit,
  calculateMetCalories,
  calculateOneRepMax,
  calculateRunningPaceAndPredictions,
  calculateStepsMetrics,
} from './fitnessUtils';

test('medicalUtils clinical reference equations produce exact values', () => {
  const bp = calculateMap(120, 80);
  assert.equal(bp.map, 93.3);
  assert.equal(bp.pulsePressure, 40);

  const gfr = calculateEgfrCkdEpi2021({ creatinineMgDl: 1.0, ageYears: 40, sex: 'male' });
  assert.ok(gfr.egfr > 85 && gfr.egfr < 105);

  const ca = calculateCorrectedCalcium(8.0, 2.0);
  assert.equal(ca.correctedMgDl, 9.6);

  const ag = calculateAnionGap({ na: 140, cl: 104, hco3: 24, albuminGDl: 4 });
  assert.equal(ag.anionGap, 12);
  assert.equal(ag.albuminCorrectedGap, 12);

  const park = calculateParklandBurnFluid(70, 20);
  assert.equal(park.total24hMl, 5600);
  assert.equal(park.first8hMl, 2800);

  const maint = calculateFluidMaintenance421(70);
  assert.equal(maint.hourlyMl, 110);
  assert.equal(maint.dailyMl, 2640);

  const eag = hba1cToEag(6.5);
  assert.equal(eag.eagMgDl, 139.8);

  assert.equal(calculatePackYears(20, 15).packYears, 15);
  assert.equal(calculateWaistHipRatio(85, 95, 170, 'male').whr, 0.89);
  assert.equal(convertClinicalLabValue('glucose', 100, 'conv-to-si'), 5.55);
});

test('fitnessUtils workout and nutrition calculations match standard formulas', () => {
  const hr = calculateHrZones(30, 60);
  assert.equal(hr.maxHr, 187);
  assert.equal(hr.zones.length, 5);

  const rm = calculateOneRepMax(100, 5);
  assert.equal(rm.epley, 116.7);

  const run = calculateRunningPaceAndPredictions(10, 50);
  assert.equal(run.paceMinPerKm, 5);
  assert.equal(run.speedKmh, 12);
  assert.equal(run.predictions.length, 4);

  const vo2 = calculateCooperVo2Max(2500);
  assert.equal(vo2.vo2Max, 44.6);

  const macros = calculateMacroSplit(2000, 'fat-loss');
  assert.equal(macros.proteinG, 175);
  assert.equal(macros.carbsG, 175);
  assert.equal(macros.fatG, 67);

  assert.equal(calculateMetCalories(70, 8, 30), 294);
  const lbm = calculateLeanBodyMass(70, 175, 'male');
  assert.ok(lbm.average > 50 && lbm.average < 62);

  const steps = calculateStepsMetrics(10000, 170, 65);
  assert.ok(steps.distanceKm > 6.5 && steps.distanceKm < 7.5);
});
