import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAirconBtu,
  calculateBodyFatUsNavy,
  calculateElectricityCost,
  calculateExactAge,
  calculateFuelTripCost,
  calculatePregnancyDueDate,
  calculateTileCount,
  calculateWaterIntakeMl,
  countBusinessDays,
  formatThaiOfficialDate,
} from './lifeUtils';

test('calculateExactAge computes exact years/months/days and BE year', () => {
  const age = calculateExactAge('2000-01-15', '2026-03-20');
  assert.equal(age.years, 26);
  assert.equal(age.months, 2);
  assert.equal(age.days, 5);
  assert.equal(age.birthYearBe, 2543);
  assert.throws(() => calculateExactAge('2030-01-01', '2026-01-01'));
});

test('formatThaiOfficialDate and countBusinessDays handle Thai calendar and holidays', () => {
  const th = formatThaiOfficialDate('2026-04-13');
  assert.equal(th.beYear, 2569);
  assert.ok(th.thaiFullDate.includes('เมษายน พ.ศ. 2569'));

  // Mon 2026-06-01 to Fri 2026-06-05 -> 5 workdays, 1 holiday skipped = 4 business days
  const bd = countBusinessDays('2026-06-01', '2026-06-05', ['2026-06-03']);
  assert.equal(bd.totalCalendarDays, 5);
  assert.equal(bd.weekendDays, 0);
  assert.equal(bd.holidayWorkdaysSkipped, 1);
  assert.equal(bd.businessDays, 4);
});

test('aircon BTU, electricity, fuel trip, and tile floor calculations are accurate', () => {
  const btu = calculateAirconBtu({ widthM: 4, lengthM: 5, sunExposureFactor: 750, occupants: 2 });
  assert.equal(btu.areaSqm, 20);
  assert.equal(btu.rawBtu, 15000);
  assert.equal(btu.recommendedBtu, 15000);

  const elec = calculateElectricityCost({ watts: 1000, hoursPerDay: 5, daysPerMonth: 30, ratePerUnit: 4.2 });
  assert.equal(elec.dailyUnits, 5);
  assert.equal(elec.monthlyUnits, 150);
  assert.equal(Math.round(elec.monthlyCost), 630);

  const fuel = calculateFuelTripCost({ distanceKm: 300, consumptionKmPerLiter: 15, fuelPricePerLiter: 38, tollFees: 100, passengers: 2 });
  assert.equal(fuel.litersUsed, 20);
  assert.equal(fuel.fuelCost, 760);
  assert.equal(fuel.totalTripCost, 860);
  assert.equal(fuel.perPerson, 430);

  const tiles = calculateTileCount({ areaWidthM: 4, areaLengthM: 5, tileWidthCm: 60, tileLengthCm: 60, wastePercent: 10, tilesPerBox: 4 });
  assert.equal(tiles.areaSqm, 20);
  assert.ok(tiles.tilesWithWaste >= 61);
  assert.ok(tiles.boxesNeeded >= 16);
});

test('water intake, pregnancy due date, and US Navy body fat calculators', () => {
  const water = calculateWaterIntakeMl(60, 30);
  assert.equal(water.totalMl, 60 * 33 + 350);

  const preg = calculatePregnancyDueDate('2026-01-01', '2026-03-12');
  assert.equal(preg.dueDateIso, '2026-10-08');
  assert.equal(preg.gestationalWeeks, 10);
  assert.equal(preg.trimester, 1);

  const bf = calculateBodyFatUsNavy({ gender: 'male', heightCm: 175, neckCm: 38, waistCm: 84 });
  assert.ok(bf.bodyFatPercent > 10 && bf.bodyFatPercent < 25);
  assert.ok(bf.idealWeightMinKg > 55 && bf.idealWeightMaxKg < 72);
});
