import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSolarTimes } from './solarUtils';
import {
  calculateJetlagPlan,
  calculateThailandVatRefund,
  checkAirlineBaggage,
  estimateEvCharging,
  findLongWeekends2026,
  getPackingChecklistPreset,
  settleGroupExpenses,
  splitHotelStayInvoice,
  THAI_PROVINCES_77,
} from './travelUtils';
import {
  autoDetectPitchHz,
  calculateRoomPaintWallpaper,
  calculateTypingStats,
  compareLoanRefinance,
  frequencyToMusicalNote,
} from './bonusToolsUtils';

test('NOAA solar equations yield realistic Bangkok sunrise/sunset and day length', () => {
  const eq = calculateSolarTimes({
    dateStr: '2026-03-20',
    latitude: 13.7563,
    longitude: 100.5018,
    utcOffsetHours: 7,
  });
  assert.ok(eq.sunrise && eq.sunrise.startsWith('06:'));
  assert.ok(eq.sunset && eq.sunset.startsWith('18:'));
  assert.ok(eq.dayLengthMinutes >= 715 && eq.dayLengthMinutes <= 735);
  assert.ok(eq.morningGoldenHour && eq.eveningGoldenHour);
});

test('Thai 2026 long weekends include Songkran and 77 provinces dataset is complete', () => {
  const weekends = findLongWeekends2026(2);
  assert.ok(weekends.some((w) => w.kind === 'natural' && w.startDate <= '2026-04-13' && w.endDate >= '2026-04-15'));
  assert.ok(weekends.some((w) => w.kind === 'bridge' && w.leaveDaysNeeded > 0));
  assert.equal(THAI_PROVINCES_77.length, 77);
});

test('Group trip debt settlement balances sum strictly to zero', () => {
  const settled = settleGroupExpenses([
    { name: 'เอ', paid: 3000 },
    { name: 'บี', paid: 900 },
    { name: 'ซี', paid: 0 },
  ]);
  assert.equal(settled.total, 3900);
  assert.equal(settled.perPerson, 1300);
  const transferSum = settled.transfers.reduce((s, t) => s + t.amount, 0);
  assert.equal(transferSum, 1700); // B owes 400 + C owes 1300 = 1700 to A
});

test('EV charging, Airline baggage, VAT refund, Jetlag, and Hotel invoice math work accurately', () => {
  const ev = estimateEvCharging({
    batteryKwh: 60,
    startSocPercent: 20,
    targetSocPercent: 80,
    chargerKw: 50,
    efficiencyPercent: 90,
    pricePerKwhBaht: 7.5,
  });
  assert.equal(ev.energyAddedKwh, 36);
  assert.equal(ev.energyDrawnKwh, 40);
  assert.equal(ev.estimatedCostBaht, 300);

  const bag = checkAirlineBaggage('airasia', [54, 34, 21], 6.5, 19);
  assert.equal(bag.cabinSizeOk, true);
  assert.equal(bag.cabinWeightOk, true);
  assert.equal(bag.checkedWeightOk, true);

  const vat = calculateThailandVatRefund([3500, 1200, 6500]);
  assert.equal(vat.eligibleTotalBaht, 10000);
  assert.equal(vat.isClaimEligible, true);

  const jetlag = calculateJetlagPlan({ originUtcOffset: 7, destUtcOffset: 9, usualBedHour: 23 });
  assert.equal(jetlag.direction, 'east');
  assert.equal(jetlag.shortestShiftHours, 2);

  const hotel = splitHotelStayInvoice({
    nightlyRateBaht: 2000,
    nights: 2,
    rooms: 1,
    guests: 2,
    serviceChargePercent: 10,
    vatPercent: 7,
  });
  assert.equal(hotel.roomSubtotal, 4000);
  assert.equal(hotel.serviceChargeBaht, 400);
  assert.equal(hotel.vatBaht, 308);
  assert.equal(hotel.grandTotal, 4708);
  assert.equal(hotel.perGuestTotal, 2354);

  assert.ok(getPackingChecklistPreset('winter-abroad', 5, 2).length >= 8);
});

test('bonusToolsUtils pitch detection, typing WPM, paint area, and refinance comparison work accurately', () => {
  const sr = 44100;
  const buf = new Float32Array(2048);
  for (let i = 0; i < buf.length; i++) {
    buf[i] = 0.6 * Math.sin((2 * Math.PI * 440 * i) / sr);
  }
  const detected = autoDetectPitchHz(buf, sr)!;
  assert.ok(Math.abs(detected - 440) < 3);
  const note = frequencyToMusicalNote(440);
  assert.equal(note.noteName, 'A');
  assert.equal(note.octave, 4);
  assert.equal(note.centsOff, 0);

  const typing = calculateTypingStats('สวัสดีครับ', 'สวัสดีครับ', 60_000);
  assert.equal(typing.accuracyPercent, 100);
  assert.equal(typing.completed, true);

  const paint = calculateRoomPaintWallpaper({
    roomLengthM: 4,
    roomWidthM: 3,
    wallHeightM: 2.8,
    doorsCount: 1,
    windowsCount: 1,
    coats: 2,
    coverageSqmPerLiter: 10,
  });
  assert.equal(paint.grossWallAreaSqm, 39.2);
  assert.ok(paint.litersNeeded > 6);

  const refi = compareLoanRefinance({
    remainingPrincipal: 2_000_000,
    remainingMonths: 240,
    currentRatePercent: 6.0,
    newRatePercent: 3.2,
    newTermMonths: 240,
    closingFeesBaht: 15_000,
  });
  assert.ok(refi.netSavingsAfterFees > 500_000);
  assert.ok(refi.breakEvenMonths !== null && refi.breakEvenMonths < 6);
});
