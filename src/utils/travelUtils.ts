import { THAI_PUBLIC_HOLIDAYS_2026, VAT_REFUND_THAILAND_RULES } from './rates';

export interface LongWeekendWindow2026 {
  startDate: string;
  endDate: string;
  totalDaysOff: number;
  leaveDaysNeeded: number;
  leaveDates: string[];
  holidaysIncluded: string[];
  kind: 'natural' | 'bridge';
}

function parseUtcDate(iso: string): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function formatUtcDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addUtcDays(d: Date, days: number): Date {
  const copy = new Date(d.getTime());
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}

/**
 * วิเคราะห์วันหยุดยาวปี 2569 (2026) ทั้งวันหยุดยาวธรรมชาติและวันลาพักร้อนเสริม 1–2 วัน (Bridge Leave)
 */
export function findLongWeekends2026(maxBridgeLeave = 2): LongWeekendWindow2026[] {
  const holidayMap = new Map<string, string>(
    THAI_PUBLIC_HOLIDAYS_2026.map((h) => [h.date, h.nameTh]),
  );

  const startYear = parseUtcDate('2026-01-01');
  const endYear = parseUtcDate('2026-12-31');
  const days: { date: string; dow: number; isBaseOff: boolean; holidayName?: string }[] = [];

  for (let d = new Date(startYear); d <= endYear; d = addUtcDays(d, 1)) {
    const iso = formatUtcDate(d);
    const dow = d.getUTCDay();
    const holidayName = holidayMap.get(iso);
    const isWeekend = dow === 0 || dow === 6;
    days.push({
      date: iso,
      dow,
      isBaseOff: isWeekend || Boolean(holidayName),
      holidayName,
    });
  }

  const results: LongWeekendWindow2026[] = [];
  const seenKeys = new Set<string>();

  // 1) Natural long weekends (>= 3 consecutive days containing >= 1 public holiday)
  let i = 0;
  while (i < days.length) {
    if (!days[i].isBaseOff) {
      i++;
      continue;
    }
    let j = i;
    while (j + 1 < days.length && days[j + 1].isBaseOff) {
      j++;
    }
    const span = days.slice(i, j + 1);
    const holidays = span.filter((x) => x.holidayName).map((x) => `${x.date.slice(5)} ${x.holidayName}`);
    if (span.length >= 3 && holidays.length >= 1) {
      const key = `${span[0].date}_${span[span.length - 1].date}`;
      seenKeys.add(key);
      results.push({
        startDate: span[0].date,
        endDate: span[span.length - 1].date,
        totalDaysOff: span.length,
        leaveDaysNeeded: 0,
        leaveDates: [],
        holidaysIncluded: holidays,
        kind: 'natural',
      });
    }
    i = j + 1;
  }

  // 2) Bridge leave windows (fill workdays up to maxBridgeLeave between base off-days)
  if (maxBridgeLeave > 0) {
    for (let s = 0; s < days.length; s++) {
      if (!days[s].isBaseOff) continue;
      // Only start at the beginning of an off-block
      if (s > 0 && days[s - 1].isBaseOff) continue;

      let leaveCount = 0;
      const leaveDates: string[] = [];
      let e = s;
      while (e + 1 < days.length) {
        const next = days[e + 1];
        if (next.isBaseOff) {
          e++;
        } else if (leaveCount < maxBridgeLeave) {
          leaveCount++;
          leaveDates.push(next.date);
          e++;
        } else {
          break;
        }
      }
      // Trim trailing leave days that didn't bridge into another off-day
      while (e > s && !days[e].isBaseOff) {
        leaveDates.pop();
        leaveCount--;
        e--;
      }

      const span = days.slice(s, e + 1);
      const holidays = span.filter((x) => x.holidayName).map((x) => `${x.date.slice(5)} ${x.holidayName}`);
      if (leaveCount > 0 && span.length >= 4 && holidays.length >= 1) {
        const key = `${span[0].date}_${span[span.length - 1].date}`;
        if (!seenKeys.has(key)) {
          seenKeys.add(key);
          results.push({
            startDate: span[0].date,
            endDate: span[span.length - 1].date,
            totalDaysOff: span.length,
            leaveDaysNeeded: leaveCount,
            leaveDates,
            holidaysIncluded: holidays,
            kind: 'bridge',
          });
        }
      }
    }
  }

  return results.sort((a, b) => a.startDate.localeCompare(b.startDate));
}

export type PackingTripType = 'beach' | 'mountain' | 'winter-abroad' | 'business';

export interface PackingItem {
  id: string;
  category: string;
  name: string;
  qty: number;
  checked: boolean;
}

export function getPackingChecklistPreset(
  tripType: PackingTripType,
  nights: number,
  travelers = 1,
): PackingItem[] {
  const safeNights = Math.max(1, Math.min(60, Math.round(nights)));
  const safePeople = Math.max(1, Math.min(20, Math.round(travelers)));

  const base: PackingItem[] = [
    { id: 'doc-id', category: 'เอกสารและการเงิน', name: 'บัตรประชาชน / พาสปอร์ต + สำเนาบนมือถือ', qty: safePeople, checked: false },
    { id: 'doc-card', category: 'เอกสารและการเงิน', name: 'เงินสด / บัตร Travel Card / ประกันเดินทาง', qty: safePeople, checked: false },
    { id: 'tech-charger', category: 'อิเล็กทรอนิกส์', name: 'สายชาร์จมือถือ + หัวชาร์จ / Power Bank', qty: safePeople, checked: false },
    { id: 'wear-tops', category: 'เสื้อผ้าและของใช้', name: 'เสื้อยืด / เสื้อลำลอง', qty: (safeNights + 1) * safePeople, checked: false },
    { id: 'wear-underwear', category: 'เสื้อผ้าและของใช้', name: 'ชุดชั้นในและถุงเท้า', qty: (safeNights + 1) * safePeople, checked: false },
    { id: 'care-kit', category: 'ของใช้ส่วนตัว & ยา', name: 'แปรงสีฟัน ยาสีฟัน ยาประจำตัว พลาสเตอร์', qty: 1, checked: false },
  ];

  if (tripType === 'beach') {
    base.push(
      { id: 'beach-swim', category: 'เฉพาะทริปทะเล', name: 'ชุดว่ายน้ำ / ผ้าเช็ดตัวแห้งไว', qty: 2 * safePeople, checked: false },
      { id: 'beach-sun', category: 'เฉพาะทริปทะเล', name: 'ครีมกันแดด SPF50+ แว่นกันแดด หมวก', qty: safePeople, checked: false },
      { id: 'beach-bag', category: 'เฉพาะทริปทะเล', name: 'ซองกันน้ำมือถือ + รองเท้าแตะ', qty: safePeople, checked: false },
    );
  } else if (tripType === 'mountain') {
    base.push(
      { id: 'mtn-jacket', category: 'เฉพาะทริปภูเขา', name: 'เสื้อกันลม / เสื้อกันหนาว', qty: safePeople, checked: false },
      { id: 'mtn-spray', category: 'เฉพาะทริปภูเขา', name: 'สเปรย์กันยุง / ไฟฉายคาดหัว', qty: 1, checked: false },
      { id: 'mtn-shoes', category: 'เฉพาะทริปภูเขา', name: 'รองเท้าผ้าใบดอกยางลึก', qty: safePeople, checked: false },
    );
  } else if (tripType === 'winter-abroad') {
    base.push(
      { id: 'win-coat', category: 'เฉพาะเมืองหนาวต่างประเทศ', name: 'เสื้อ Heattech + เสื้อโค้ทกันหนาว / ถุงมือ', qty: 2 * safePeople, checked: false },
      { id: 'win-plug', category: 'เฉพาะเมืองหนาวต่างประเทศ', name: 'Universal Travel Adapter (หัวแปลงปลั๊ก)', qty: safePeople, checked: false },
      { id: 'win-cream', category: 'เฉพาะเมืองหนาวต่างประเทศ', name: 'ลิปบาล์ม + โลชั่นกันผิวแห้งแตก', qty: safePeople, checked: false },
    );
  } else {
    base.push(
      { id: 'biz-suit', category: 'เฉพาะทริปทำงาน', name: 'ชุดสูท / เสื้อเชิ้ตรีดเรียบ', qty: Math.min(safeNights + 1, 4) * safePeople, checked: false },
      { id: 'biz-laptop', category: 'เฉพาะทริปทำงาน', name: 'โน้ตบุ๊ก + อะแดปเตอร์ + เมาส์ / พรีเซนต์สำรอง', qty: safePeople, checked: false },
    );
  }

  return base;
}

export interface GroupExpenseMember {
  name: string;
  paid: number;
}

export interface DebtTransfer {
  from: string;
  to: string;
  amount: number;
}

export function settleGroupExpenses(members: GroupExpenseMember[]): {
  total: number;
  perPerson: number;
  balances: { name: string; paid: number; net: number }[];
  transfers: DebtTransfer[];
} {
  const clean = members
    .map((m) => ({ name: m.name.trim() || 'สมาชิก', paid: Math.max(0, Number(m.paid) || 0) }));
  if (clean.length === 0) {
    return { total: 0, perPerson: 0, balances: [], transfers: [] };
  }

  const total = clean.reduce((s, m) => s + m.paid, 0);
  const perPerson = total / clean.length;

  const balances = clean.map((m) => ({
    name: m.name,
    paid: Number(m.paid.toFixed(2)),
    net: Number((m.paid - perPerson).toFixed(2)),
  }));

  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ name: b.name, amount: -b.net }))
    .sort((a, b) => b.amount - a.amount);

  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ name: b.name, amount: b.net }))
    .sort((a, b) => b.amount - a.amount);

  const transfers: DebtTransfer[] = [];
  let di = 0;
  let ci = 0;
  while (di < debtors.length && ci < creditors.length) {
    const pay = Math.min(debtors[di].amount, creditors[ci].amount);
    if (pay >= 0.01) {
      transfers.push({
        from: debtors[di].name,
        to: creditors[ci].name,
        amount: Number(pay.toFixed(2)),
      });
    }
    debtors[di].amount -= pay;
    creditors[ci].amount -= pay;
    if (debtors[di].amount < 0.01) di++;
    if (creditors[ci].amount < 0.01) ci++;
  }

  return {
    total: Number(total.toFixed(2)),
    perPerson: Number(perPerson.toFixed(2)),
    balances,
    transfers,
  };
}

export interface AirlineBaggagePreset {
  id: string;
  airline: string;
  cabinMaxCm: [number, number, number];
  cabinMaxKg: number;
  checkedMaxSumCm: number;
  checkedMaxKg: number;
  noteTh: string;
}

export const AIRLINE_BAGGAGE_PRESETS: readonly AirlineBaggagePreset[] = [
  {
    id: 'airasia',
    airline: 'AirAsia (FD / XJ)',
    cabinMaxCm: [56, 36, 23],
    cabinMaxKg: 7,
    checkedMaxSumCm: 158,
    checkedMaxKg: 20,
    noteTh: 'ถือขึ้นเครื่อง 2 ชิ้นรวมไม่เกิน 7 กก. (กระเป๋าลาก + กระเป๋าเล็ก)',
  },
  {
    id: 'nokair',
    airline: 'Nok Air / Thai Lion Air',
    cabinMaxCm: [56, 36, 23],
    cabinMaxKg: 7,
    checkedMaxSumCm: 158,
    checkedMaxKg: 20,
    noteTh: 'เช็กขนาดสัมภาระโหลดและค่าธรรมเนียมตามแพ็กเกจบัตรโดยสาร',
  },
  {
    id: 'thaiairways',
    airline: 'Thai Airways (TG - Economy)',
    cabinMaxCm: [56, 45, 25],
    cabinMaxKg: 7,
    checkedMaxSumCm: 158,
    checkedMaxKg: 23,
    noteTh: 'โหลดกระเป๋าฟรีตามคลาสตั๋ว 20–30 กก. ผลรวม ก+ย+ส ≤ 158 ซม.',
  },
  {
    id: 'bangkokair',
    airline: 'Bangkok Airways (PG)',
    cabinMaxCm: [56, 36, 23],
    cabinMaxKg: 7,
    checkedMaxSumCm: 158,
    checkedMaxKg: 20,
    noteTh: 'ผู้โดยสารชั้นประหยัดได้น้ำหนักโหลดมาตรฐาน 20 กก.',
  },
  {
    id: 'ana-jal',
    airline: 'ANA / JAL (ญี่ปุ่น Economy)',
    cabinMaxCm: [55, 40, 25],
    cabinMaxKg: 10,
    checkedMaxSumCm: 158,
    checkedMaxKg: 23,
    noteTh: 'ถือขึ้นเครื่องได้ถึง 10 กก. และโหลดใบละไม่เกิน 23 กก. (2 ใบในหลายเส้นทาง)',
  },
  {
    id: 'sq',
    airline: 'Singapore Airlines (SQ)',
    cabinMaxCm: [56, 36, 23],
    cabinMaxKg: 7,
    checkedMaxSumCm: 158,
    checkedMaxKg: 25,
    noteTh: 'ขนาด Carry-on รวม 3 ด้านไม่เกิน 115 ซม. และโหลดขั้นต่ำ 25–30 กก.',
  },
];

export function checkAirlineBaggage(
  presetId: string,
  bagDimsCm: [number, number, number],
  cabinKg: number,
  checkedKg: number,
): {
  preset: AirlineBaggagePreset;
  cabinSizeOk: boolean;
  cabinWeightOk: boolean;
  checkedSizeOk: boolean;
  checkedWeightOk: boolean;
  bagLinearSumCm: number;
} {
  const preset = AIRLINE_BAGGAGE_PRESETS.find((p) => p.id === presetId) ?? AIRLINE_BAGGAGE_PRESETS[0];
  const sortedBag = [...bagDimsCm].map((n) => Math.max(0, n)).sort((a, b) => b - a);
  const sortedLimit = [...preset.cabinMaxCm].sort((a, b) => b - a);
  const cabinSizeOk =
    sortedBag[0] <= sortedLimit[0] && sortedBag[1] <= sortedLimit[1] && sortedBag[2] <= sortedLimit[2];
  const cabinWeightOk = cabinKg <= preset.cabinMaxKg;
  const bagLinearSumCm = Number((sortedBag[0] + sortedBag[1] + sortedBag[2]).toFixed(1));
  const checkedSizeOk = bagLinearSumCm <= preset.checkedMaxSumCm;
  const checkedWeightOk = checkedKg <= preset.checkedMaxKg;
  return { preset, cabinSizeOk, cabinWeightOk, checkedSizeOk, checkedWeightOk, bagLinearSumCm };
}

export function estimateEvCharging(params: {
  batteryKwh: number;
  startSocPercent: number;
  targetSocPercent: number;
  chargerKw: number;
  efficiencyPercent?: number;
  pricePerKwhBaht: number;
}): {
  energyAddedKwh: number;
  energyDrawnKwh: number;
  estimatedMinutes: number;
  estimatedCostBaht: number;
} {
  const battery = Math.max(1, params.batteryKwh);
  const start = Math.max(0, Math.min(100, params.startSocPercent));
  const target = Math.max(start, Math.min(100, params.targetSocPercent));
  const charger = Math.max(1, params.chargerKw);
  const eff = Math.max(0.5, Math.min(1, (params.efficiencyPercent ?? 90) / 100));
  const energyAddedKwh = (battery * (target - start)) / 100;
  const energyDrawnKwh = energyAddedKwh / eff;
  // DC fast charge above 80% tapers slightly (~15% slower average above 80%)
  const taperFactor = target > 80 && charger >= 30 ? 1.15 : 1;
  const hours = (energyDrawnKwh / charger) * taperFactor;
  return {
    energyAddedKwh: Number(energyAddedKwh.toFixed(2)),
    energyDrawnKwh: Number(energyDrawnKwh.toFixed(2)),
    estimatedMinutes: Math.round(hours * 60),
    estimatedCostBaht: Number((energyDrawnKwh * Math.max(0, params.pricePerKwhBaht)).toFixed(2)),
  };
}

export function estimateHighwayDrive(params: {
  distanceKm: number;
  avgSpeedKmh: number;
  restStopsCount: number;
  restMinutesPerStop: number;
  tollBaht: number;
  fuelCostPerKmBaht?: number;
}): {
  drivingMinutes: number;
  restMinutes: number;
  totalMinutes: number;
  estimatedFuelBaht: number;
  totalTripCostBaht: number;
} {
  const dist = Math.max(0, params.distanceKm);
  const speed = Math.max(10, params.avgSpeedKmh);
  const drivingMinutes = Math.round((dist / speed) * 60);
  const restMinutes = Math.max(0, params.restStopsCount) * Math.max(0, params.restMinutesPerStop);
  const estimatedFuelBaht = Number((dist * Math.max(0, params.fuelCostPerKmBaht ?? 0)).toFixed(2));
  const toll = Math.max(0, params.tollBaht);
  return {
    drivingMinutes,
    restMinutes,
    totalMinutes: drivingMinutes + restMinutes,
    estimatedFuelBaht,
    totalTripCostBaht: Number((estimatedFuelBaht + toll).toFixed(2)),
  };
}

/**
 * คำนวณขอคืนภาษีมูลค่าเพิ่มสำหรับนักท่องเที่ยวต่างชาติ (VAT Refund for Tourists ประเทศไทย)
 */
export function calculateThailandVatRefund(receiptsBaht: number[]): {
  eligibleReceipts: number[];
  ineligibleReceipts: number[];
  eligibleTotalBaht: number;
  vatIncluded7PercentBaht: number;
  estimatedRefundMinBaht: number;
  estimatedRefundMaxBaht: number;
  isClaimEligible: boolean;
} {
  const valid = receiptsBaht.filter((n) => Number.isFinite(n) && n > 0);
  const eligibleReceipts = valid.filter((n) => n >= VAT_REFUND_THAILAND_RULES.minPurchasePerStorePerDayBaht);
  const ineligibleReceipts = valid.filter((n) => n < VAT_REFUND_THAILAND_RULES.minPurchasePerStorePerDayBaht);
  const eligibleTotalBaht = eligibleReceipts.reduce((s, n) => s + n, 0);
  const vatIncluded7PercentBaht = Number(((eligibleTotalBaht * 7) / 107).toFixed(2));
  const isClaimEligible = eligibleTotalBaht >= VAT_REFUND_THAILAND_RULES.minTotalClaimBaht;

  // Thailand Tourist VAT refund tiered rate schedule (~4.0% at 2,000 THB up to ~6.1% at high tiers)
  let tierRate = 0;
  if (eligibleTotalBaht >= 200_000) tierRate = 0.061;
  else if (eligibleTotalBaht >= 100_000) tierRate = 0.06;
  else if (eligibleTotalBaht >= 50_000) tierRate = 0.056;
  else if (eligibleTotalBaht >= 20_000) tierRate = 0.052;
  else if (eligibleTotalBaht >= 10_000) tierRate = 0.048;
  else if (eligibleTotalBaht >= 5_000) tierRate = 0.045;
  else if (eligibleTotalBaht >= 2_000) tierRate = 0.04;

  const baseEstimate = isClaimEligible ? Math.round(eligibleTotalBaht * tierRate) : 0;
  return {
    eligibleReceipts,
    ineligibleReceipts,
    eligibleTotalBaht: Number(eligibleTotalBaht.toFixed(2)),
    vatIncluded7PercentBaht,
    estimatedRefundMinBaht: Math.max(0, Math.round(baseEstimate * 0.92)),
    estimatedRefundMaxBaht: Math.min(Math.round(vatIncluded7PercentBaht), Math.round(baseEstimate * 1.05)),
    isClaimEligible,
  };
}

export interface ThaiProvinceRecord {
  nameTh: string;
  nameEn: string;
  region: 'กลาง' | 'เหนือ' | 'ตะวันออกเฉียงเหนือ' | 'ตะวันออก' | 'ตะวันตก' | 'ใต้';
  postalPrefix: string;
  plateCode: string;
  airportIata?: string;
}

export const THAI_PROVINCES_77: readonly ThaiProvinceRecord[] = [
  { nameTh: 'กรุงเทพมหานคร', nameEn: 'Bangkok', region: 'กลาง', postalPrefix: '10', plateCode: 'กทม', airportIata: 'BKK / DMK' },
  { nameTh: 'สมุทรปราการ', nameEn: 'Samut Prakan', region: 'กลาง', postalPrefix: '10', plateCode: 'สป', airportIata: 'BKK' },
  { nameTh: 'นนทบุรี', nameEn: 'Nonthaburi', region: 'กลาง', postalPrefix: '11', plateCode: 'นบ' },
  { nameTh: 'ปทุมธานี', nameEn: 'Pathum Thani', region: 'กลาง', postalPrefix: '12', plateCode: 'ปท' },
  { nameTh: 'พระนครศรีอยุธยา', nameEn: 'Phra Nakhon Si Ayutthaya', region: 'กลาง', postalPrefix: '13', plateCode: 'อย' },
  { nameTh: 'อ่างทอง', nameEn: 'Ang Thong', region: 'กลาง', postalPrefix: '14', plateCode: 'อท' },
  { nameTh: 'ลพบุรี', nameEn: 'Lopburi', region: 'กลาง', postalPrefix: '15', plateCode: 'ลบ' },
  { nameTh: 'สิงห์บุรี', nameEn: 'Sing Buri', region: 'กลาง', postalPrefix: '16', plateCode: 'สห' },
  { nameTh: 'ชัยนาท', nameEn: 'Chai Nat', region: 'กลาง', postalPrefix: '17', plateCode: 'ชน' },
  { nameTh: 'สระบุรี', nameEn: 'Saraburi', region: 'กลาง', postalPrefix: '18', plateCode: 'สบ' },
  { nameTh: 'ชลบุรี', nameEn: 'Chonburi', region: 'ตะวันออก', postalPrefix: '20', plateCode: 'ชบ', airportIata: 'UTP' },
  { nameTh: 'ระยอง', nameEn: 'Rayong', region: 'ตะวันออก', postalPrefix: '21', plateCode: 'รย', airportIata: 'UTP' },
  { nameTh: 'จันทบุรี', nameEn: 'Chanthaburi', region: 'ตะวันออก', postalPrefix: '22', plateCode: 'จบ' },
  { nameTh: 'ตราด', nameEn: 'Trat', region: 'ตะวันออก', postalPrefix: '23', plateCode: 'ตร', airportIata: 'TDX' },
  { nameTh: 'ฉะเชิงเทรา', nameEn: 'Chachoengsao', region: 'ตะวันออก', postalPrefix: '24', plateCode: 'ฉช' },
  { nameTh: 'ปราจีนบุรี', nameEn: 'Prachin Buri', region: 'ตะวันออก', postalPrefix: '25', plateCode: 'ปจ' },
  { nameTh: 'นครนายก', nameEn: 'Nakhon Nayok', region: 'กลาง', postalPrefix: '26', plateCode: 'นย' },
  { nameTh: 'สระแก้ว', nameEn: 'Sa Kaeo', region: 'ตะวันออก', postalPrefix: '27', plateCode: 'สก' },
  { nameTh: 'นครราชสีมา', nameEn: 'Nakhon Ratchasima', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '30', plateCode: 'นม', airportIata: 'NAK' },
  { nameTh: 'บุรีรัมย์', nameEn: 'Buri Ram', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '31', plateCode: 'บร', airportIata: 'BFV' },
  { nameTh: 'สุรินทร์', nameEn: 'Surin', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '32', plateCode: 'สร' },
  { nameTh: 'ศรีสะเกษ', nameEn: 'Si Sa Ket', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '33', plateCode: 'ศก' },
  { nameTh: 'อุบลราชธานี', nameEn: 'Ubon Ratchathani', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '34', plateCode: 'อบ', airportIata: 'UBP' },
  { nameTh: 'ยโสธร', nameEn: 'Yasothon', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '35', plateCode: 'ยส' },
  { nameTh: 'ชัยภูมิ', nameEn: 'Chaiyaphum', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '36', plateCode: 'ชย' },
  { nameTh: 'อำนาจเจริญ', nameEn: 'Amnat Charoen', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '37', plateCode: 'อจ' },
  { nameTh: 'บึงกาฬ', nameEn: 'Bueng Kan', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '38', plateCode: 'บก' },
  { nameTh: 'หนองบัวลำภู', nameEn: 'Nong Bua Lam Phu', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '39', plateCode: 'นภ' },
  { nameTh: 'ขอนแก่น', nameEn: 'Khon Kaen', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '40', plateCode: 'ขก', airportIata: 'KKC' },
  { nameTh: 'อุดรธานี', nameEn: 'Udon Thani', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '41', plateCode: 'อด', airportIata: 'UTH' },
  { nameTh: 'เลย', nameEn: 'Loei', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '42', plateCode: 'ลย', airportIata: 'LOE' },
  { nameTh: 'หนองคาย', nameEn: 'Nong Khai', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '43', plateCode: 'นค' },
  { nameTh: 'มหาสารคาม', nameEn: 'Maha Sarakham', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '44', plateCode: 'มค' },
  { nameTh: 'ร้อยเอ็ด', nameEn: 'Roi Et', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '45', plateCode: 'รอ', airportIata: 'ROI' },
  { nameTh: 'กาฬสินธุ์', nameEn: 'Kalasin', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '46', plateCode: 'กส' },
  { nameTh: 'สกลนคร', nameEn: 'Sakon Nakhon', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '47', plateCode: 'สน', airportIata: 'SNO' },
  { nameTh: 'นครพนม', nameEn: 'Nakhon Phanom', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '48', plateCode: 'นพ', airportIata: 'KOP' },
  { nameTh: 'มุกดาหาร', nameEn: 'Mukdahan', region: 'ตะวันออกเฉียงเหนือ', postalPrefix: '49', plateCode: 'มห' },
  { nameTh: 'เชียงใหม่', nameEn: 'Chiang Mai', region: 'เหนือ', postalPrefix: '50', plateCode: 'ชม', airportIata: 'CNX' },
  { nameTh: 'ลำพูน', nameEn: 'Lamphun', region: 'เหนือ', postalPrefix: '51', plateCode: 'ลพ' },
  { nameTh: 'ลำปาง', nameEn: 'Lampang', region: 'เหนือ', postalPrefix: '52', plateCode: 'ลป', airportIata: 'LPT' },
  { nameTh: 'อุตรดิตถ์', nameEn: 'Uttaradit', region: 'เหนือ', postalPrefix: '53', plateCode: 'อต' },
  { nameTh: 'แพร่', nameEn: 'Phrae', region: 'เหนือ', postalPrefix: '54', plateCode: 'พร', airportIata: 'PRH' },
  { nameTh: 'น่าน', nameEn: 'Nan', region: 'เหนือ', postalPrefix: '55', plateCode: 'นน', airportIata: 'NNT' },
  { nameTh: 'พะเยา', nameEn: 'Phayao', region: 'เหนือ', postalPrefix: '56', plateCode: 'พย' },
  { nameTh: 'เชียงราย', nameEn: 'Chiang Rai', region: 'เหนือ', postalPrefix: '57', plateCode: 'ชร', airportIata: 'CEI' },
  { nameTh: 'แม่ฮ่องสอน', nameEn: 'Mae Hong Son', region: 'เหนือ', postalPrefix: '58', plateCode: 'มส', airportIata: 'HGN' },
  { nameTh: 'นครสวรรค์', nameEn: 'Nakhon Sawan', region: 'กลาง', postalPrefix: '60', plateCode: 'นว' },
  { nameTh: 'อุทัยธานี', nameEn: 'Uthai Thani', region: 'กลาง', postalPrefix: '61', plateCode: 'อน' },
  { nameTh: 'กำแพงเพชร', nameEn: 'Kamphaeng Phet', region: 'กลาง', postalPrefix: '62', plateCode: 'กพ' },
  { nameTh: 'ตาก', nameEn: 'Tak', region: 'ตะวันตก', postalPrefix: '63', plateCode: 'ตก', airportIata: 'MAQ' },
  { nameTh: 'สุโขทัย', nameEn: 'Sukhothai', region: 'กลาง', postalPrefix: '64', plateCode: 'สท', airportIata: 'THS' },
  { nameTh: 'พิษณุโลก', nameEn: 'Phitsanulok', region: 'กลาง', postalPrefix: '65', plateCode: 'พล', airportIata: 'PHS' },
  { nameTh: 'พิจิตร', nameEn: 'Phichit', region: 'กลาง', postalPrefix: '66', plateCode: 'พจ' },
  { nameTh: 'เพชรบูรณ์', nameEn: 'Phetchabun', region: 'กลาง', postalPrefix: '67', plateCode: 'พช' },
  { nameTh: 'ราชบุรี', nameEn: 'Ratchaburi', region: 'ตะวันตก', postalPrefix: '70', plateCode: 'รบ' },
  { nameTh: 'กาญจนบุรี', nameEn: 'Kanchanaburi', region: 'ตะวันตก', postalPrefix: '71', plateCode: 'กจ' },
  { nameTh: 'สุพรรณบุรี', nameEn: 'Suphan Buri', region: 'กลาง', postalPrefix: '72', plateCode: 'สพ' },
  { nameTh: 'นครปฐม', nameEn: 'Nakhon Pathom', region: 'กลาง', postalPrefix: '73', plateCode: 'นฐ' },
  { nameTh: 'สมุทรสาคร', nameEn: 'Samut Sakhon', region: 'กลาง', postalPrefix: '74', plateCode: 'สค' },
  { nameTh: 'สมุทรสงคราม', nameEn: 'Samut Songkhram', region: 'กลาง', postalPrefix: '75', plateCode: 'สส' },
  { nameTh: 'เพชรบุรี', nameEn: 'Phetchaburi', region: 'ตะวันตก', postalPrefix: '76', plateCode: 'พบ' },
  { nameTh: 'ประจวบคีรีขันธ์', nameEn: 'Prachuap Khiri Khan', region: 'ตะวันตก', postalPrefix: '77', plateCode: 'ปข', airportIata: 'HHQ' },
  { nameTh: 'นครศรีธรรมราช', nameEn: 'Nakhon Si Thammarat', region: 'ใต้', postalPrefix: '80', plateCode: 'นศ', airportIata: 'NST' },
  { nameTh: 'กระบี่', nameEn: 'Krabi', region: 'ใต้', postalPrefix: '81', plateCode: 'กบ', airportIata: 'KBV' },
  { nameTh: 'พังงา', nameEn: 'Phang Nga', region: 'ใต้', postalPrefix: '82', plateCode: 'พง' },
  { nameTh: 'ภูเก็ต', nameEn: 'Phuket', region: 'ใต้', postalPrefix: '83', plateCode: 'ภก', airportIata: 'HKT' },
  { nameTh: 'สุราษฎร์ธานี', nameEn: 'Surat Thani', region: 'ใต้', postalPrefix: '84', plateCode: 'สฎ', airportIata: 'URT / USM' },
  { nameTh: 'ระนอง', nameEn: 'Ranong', region: 'ใต้', postalPrefix: '85', plateCode: 'รน', airportIata: 'UNN' },
  { nameTh: 'ชุมพร', nameEn: 'Chumphon', region: 'ใต้', postalPrefix: '86', plateCode: 'ชพ', airportIata: 'CJM' },
  { nameTh: 'สงขลา', nameEn: 'Songkhla', region: 'ใต้', postalPrefix: '90', plateCode: 'สข', airportIata: 'HDY' },
  { nameTh: 'สตูล', nameEn: 'Satun', region: 'ใต้', postalPrefix: '91', plateCode: 'สต' },
  { nameTh: 'ตรัง', nameEn: 'Trang', region: 'ใต้', postalPrefix: '92', plateCode: 'ตง', airportIata: 'TST' },
  { nameTh: 'พัทลุง', nameEn: 'Phatthalung', region: 'ใต้', postalPrefix: '93', plateCode: 'พท' },
  { nameTh: 'ปัตตานี', nameEn: 'Pattani', region: 'ใต้', postalPrefix: '94', plateCode: 'ปน' },
  { nameTh: 'ยะลา', nameEn: 'Yala', region: 'ใต้', postalPrefix: '95', plateCode: 'ยล', airportIata: 'BTZ' },
  { nameTh: 'นราธิวาส', nameEn: 'Narathiwat', region: 'ใต้', postalPrefix: '96', plateCode: 'นธ', airportIata: 'NAW' },
];

export function calculateJetlagPlan(params: {
  originUtcOffset: number;
  destUtcOffset: number;
  usualBedHour: number;
}): {
  rawDiffHours: number;
  shortestShiftHours: number;
  direction: 'east' | 'west' | 'none';
  recoveryDays: number;
  schedule: { dayLabel: string; targetBedHour: string; lightAdvice: string }[];
} {
  let diff = params.destUtcOffset - params.originUtcOffset;
  if (diff > 12) diff -= 24;
  if (diff < -12) diff += 24;

  const direction: 'east' | 'west' | 'none' = diff > 0 ? 'east' : diff < 0 ? 'west' : 'none';
  const absDiff = Math.abs(diff);
  const recoveryDays = absDiff === 0 ? 0 : Math.max(1, Math.ceil(absDiff / 1.5));

  const schedule: { dayLabel: string; targetBedHour: string; lightAdvice: string }[] = [];
  const stepPerDay = direction === 'east' ? -1 : 1.5;

  for (let d = 1; d <= Math.min(7, Math.max(1, recoveryDays)); d++) {
    const shifted = ((params.usualBedHour + stepPerDay * d) % 24 + 24) % 24;
    const hh = Math.floor(shifted);
    const mm = Math.round((shifted - hh) * 60);
    schedule.push({
      dayLabel: `วันที่ ${d} ก่อน/หลังเดินทาง`,
      targetBedHour: `${String(hh).padStart(2, '0')}:${String(mm === 60 ? 0 : mm).padStart(2, '0')} น.`,
      lightAdvice:
        direction === 'east'
          ? 'รับแสงแดดยามเช้าและเลี่ยงแสงจ้าช่วงค่ำ เพื่อเลื่อนนาฬิกาชีวภาพให้เร็วขึ้น'
          : direction === 'west'
            ? 'รับแสงแดดช่วงบ่ายถึงเย็นเพื่อยืดเวลาตื่นให้เข้านอนช้าลงตามเวลาปลายทาง'
            : 'เวลาต่างกันน้อย ไม่จำเป็นต้องปรับเวลานอนล่วงหน้า',
    });
  }

  return {
    rawDiffHours: Number((params.destUtcOffset - params.originUtcOffset).toFixed(1)),
    shortestShiftHours: Number(diff.toFixed(1)),
    direction,
    recoveryDays,
    schedule,
  };
}

export interface CampingGearItem {
  name: string;
  category: string;
  weightGrams: number;
  qty: number;
}

export function summarizeCampingGear(items: CampingGearItem[]): {
  totalGrams: number;
  totalKg: number;
  byCategory: { category: string; grams: number; percent: number }[];
} {
  const totalGrams = items.reduce((s, it) => s + Math.max(0, it.weightGrams) * Math.max(1, it.qty), 0);
  const catMap = new Map<string, number>();
  for (const it of items) {
    const w = Math.max(0, it.weightGrams) * Math.max(1, it.qty);
    catMap.set(it.category, (catMap.get(it.category) ?? 0) + w);
  }
  const byCategory = Array.from(catMap.entries())
    .map(([category, grams]) => ({
      category,
      grams,
      percent: totalGrams > 0 ? Number(((grams / totalGrams) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.grams - a.grams);

  return {
    totalGrams,
    totalKg: Number((totalGrams / 1000).toFixed(2)),
    byCategory,
  };
}

export function splitHotelStayInvoice(params: {
  nightlyRateBaht: number;
  nights: number;
  rooms: number;
  guests: number;
  serviceChargePercent: number;
  vatPercent: number;
}): {
  roomSubtotal: number;
  serviceChargeBaht: number;
  vatBaht: number;
  grandTotal: number;
  perNightTotal: number;
  perGuestTotal: number;
} {
  const rate = Math.max(0, params.nightlyRateBaht);
  const nights = Math.max(1, params.nights);
  const rooms = Math.max(1, params.rooms);
  const guests = Math.max(1, params.guests);
  const roomSubtotal = rate * nights * rooms;
  const serviceChargeBaht = roomSubtotal * (Math.max(0, params.serviceChargePercent) / 100);
  const vatBaht = (roomSubtotal + serviceChargeBaht) * (Math.max(0, params.vatPercent) / 100);
  const grandTotal = roomSubtotal + serviceChargeBaht + vatBaht;

  return {
    roomSubtotal: Number(roomSubtotal.toFixed(2)),
    serviceChargeBaht: Number(serviceChargeBaht.toFixed(2)),
    vatBaht: Number(vatBaht.toFixed(2)),
    grandTotal: Number(grandTotal.toFixed(2)),
    perNightTotal: Number((grandTotal / nights).toFixed(2)),
    perGuestTotal: Number((grandTotal / guests).toFixed(2)),
  };
}
