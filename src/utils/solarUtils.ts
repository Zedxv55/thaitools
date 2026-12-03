export interface SolarLocationPreset {
  id: string;
  labelTh: string;
  latitude: number;
  longitude: number;
  utcOffsetHours: number;
}

export const SOLAR_LOCATION_PRESETS: readonly SolarLocationPreset[] = [
  { id: 'bkk', labelTh: 'กรุงเทพมหานคร (ไทย)', latitude: 13.7563, longitude: 100.5018, utcOffsetHours: 7 },
  { id: 'cnx', labelTh: 'เชียงใหม่ (ไทย)', latitude: 18.7883, longitude: 98.9853, utcOffsetHours: 7 },
  { id: 'hkt', labelTh: 'ภูเก็ต (ไทย)', latitude: 7.8804, longitude: 98.3923, utcOffsetHours: 7 },
  { id: 'kkc', labelTh: 'ขอนแก่น (ไทย)', latitude: 16.4322, longitude: 102.8236, utcOffsetHours: 7 },
  { id: 'hdY', labelTh: 'หาดใหญ่ / สงขลา (ไทย)', latitude: 7.0084, longitude: 100.4747, utcOffsetHours: 7 },
  { id: 'tyo', labelTh: 'โตเกียว (ญี่ปุ่น)', latitude: 35.6762, longitude: 139.6503, utcOffsetHours: 9 },
  { id: 'icn', labelTh: 'โซล (เกาหลีใต้)', latitude: 37.5665, longitude: 126.978, utcOffsetHours: 9 },
  { id: 'lon', labelTh: 'ลอนดอน (สหราชอาณาจักร)', latitude: 51.5072, longitude: -0.1276, utcOffsetHours: 0 },
];

export interface SolarTimesResult {
  dateStr: string;
  sunrise: string | null;
  sunset: string | null;
  solarNoon: string;
  dayLengthMinutes: number;
  morningBlueHour: string | null;
  morningGoldenHour: string | null;
  eveningGoldenHour: string | null;
  eveningBlueHour: string | null;
  declinationDeg: number;
}

const DEG_TO_RAD = Math.PI / 180;
const RAD_TO_DEG = 180 / Math.PI;

export function formatMinutesToHHMM(totalMinutes: number): string {
  const normalized = ((Math.round(totalMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(normalized / 60);
  const mm = normalized % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

function getDayOfYear(date: Date): number {
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const current = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return Math.floor((current - start) / 86_400_000) + 1;
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * NOAA General Solar Position Equations
 * คำนวณเวลาพระอาทิตย์ขึ้น-ตก แสงทอง (Golden Hour: Sun 0° ถึง +6°) และแสงน้ำเงิน (Blue Hour: -6° ถึง -4°)
 */
export function calculateSolarTimes(params: {
  dateStr: string;
  latitude: number;
  longitude: number;
  utcOffsetHours: number;
}): SolarTimesResult {
  const { dateStr, latitude, longitude, utcOffsetHours } = params;
  const parsed = new Date(`${dateStr}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('รูปแบบวันที่ไม่ถูกต้อง (ต้องเป็น YYYY-MM-DD)');
  }
  const lat = Math.max(-89.9, Math.min(89.9, latitude));
  const lng = Math.max(-180, Math.min(180, longitude));

  const year = parsed.getUTCFullYear();
  const daysInYear = isLeapYear(year) ? 366 : 365;
  const dayOfYear = getDayOfYear(parsed);

  // Fractional year gamma in radians (evaluated at local solar noon ~ 12h)
  const gamma = ((2 * Math.PI) / daysInYear) * (dayOfYear - 1);

  const eqTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma));

  const declRad =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma);

  const solarNoonMinutes = 720 - 4 * lng - eqTime + utcOffsetHours * 60;

  const computeHalfDayMinutes = (zenithDeg: number): number | null => {
    const latRad = lat * DEG_TO_RAD;
    const zenithRad = zenithDeg * DEG_TO_RAD;
    const cosHa =
      Math.cos(zenithRad) / (Math.cos(latRad) * Math.cos(declRad)) -
      Math.tan(latRad) * Math.tan(declRad);
    if (cosHa > 1 || cosHa < -1) return null;
    const haDeg = Math.acos(cosHa) * RAD_TO_DEG;
    return haDeg * 4; // 1 degree = 4 minutes
  };

  // Standard sunrise/sunset zenith = 90.833° (includes refraction + solar disc radius)
  const halfSunrise = computeHalfDayMinutes(90.833);
  // Civil twilight / Blue hour (~ -6° elevation => zenith 96°, -4° => zenith 94°)
  const halfCivil6 = computeHalfDayMinutes(96);
  const halfBlue4 = computeHalfDayMinutes(94);
  // Golden hour (~ 0° to +6° elevation => zenith 90° to 84°)
  const halfGolden6 = computeHalfDayMinutes(84);

  const sunriseMin = halfSunrise !== null ? solarNoonMinutes - halfSunrise : null;
  const sunsetMin = halfSunrise !== null ? solarNoonMinutes + halfSunrise : null;

  const morningBlueHour =
    halfCivil6 !== null && halfBlue4 !== null
      ? `${formatMinutesToHHMM(solarNoonMinutes - halfCivil6)} – ${formatMinutesToHHMM(solarNoonMinutes - halfBlue4)}`
      : null;

  const morningGoldenHour =
    sunriseMin !== null && halfGolden6 !== null
      ? `${formatMinutesToHHMM(sunriseMin)} – ${formatMinutesToHHMM(solarNoonMinutes - halfGolden6)}`
      : null;

  const eveningGoldenHour =
    sunsetMin !== null && halfGolden6 !== null
      ? `${formatMinutesToHHMM(solarNoonMinutes + halfGolden6)} – ${formatMinutesToHHMM(sunsetMin)}`
      : null;

  const eveningBlueHour =
    halfCivil6 !== null && halfBlue4 !== null
      ? `${formatMinutesToHHMM(solarNoonMinutes + halfBlue4)} – ${formatMinutesToHHMM(solarNoonMinutes + halfCivil6)}`
      : null;

  return {
    dateStr,
    sunrise: sunriseMin !== null ? formatMinutesToHHMM(sunriseMin) : null,
    sunset: sunsetMin !== null ? formatMinutesToHHMM(sunsetMin) : null,
    solarNoon: formatMinutesToHHMM(solarNoonMinutes),
    dayLengthMinutes: halfSunrise !== null ? Math.round(halfSunrise * 2) : 0,
    morningBlueHour,
    morningGoldenHour,
    eveningGoldenHour,
    eveningBlueHour,
    declinationDeg: Number((declRad * RAD_TO_DEG).toFixed(2)),
  };
}
