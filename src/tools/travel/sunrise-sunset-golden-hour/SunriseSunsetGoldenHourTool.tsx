import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateSolarTimes, SOLAR_LOCATION_PRESETS } from '../../../utils/solarUtils';

export default function SunriseSunsetGoldenHourTool() {
  const tool = getToolBySlug('sunrise-sunset-golden-hour')!;
  const [dateStr, setDateStr] = useState('2026-12-03');
  const [lat, setLat] = useState(13.7563);
  const [lng, setLng] = useState(100.5018);
  const [utcOffset, setUtcOffset] = useState(7);

  const solar = useMemo(
    () =>
      calculateSolarTimes({
        dateStr,
        latitude: lat,
        longitude: lng,
        utcOffsetHours: utcOffset,
      }),
    [dateStr, lat, lng, utcOffset],
  );

  const dayHours = Math.floor(solar.dayLengthMinutes / 60);
  const dayMins = solar.dayLengthMinutes % 60;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap gap-2">
            {SOLAR_LOCATION_PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setLat(p.latitude);
                  setLng(p.longitude);
                  setUtcOffset(p.utcOffsetHours);
                }}
                className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {p.labelTh}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label htmlFor="solar-date" className="block text-sm font-medium mb-1">วันที่เดินทาง</label>
              <input
                id="solar-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value || '2026-12-03')}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="solar-lat" className="block text-sm font-medium mb-1">ละติจูด (Lat)</label>
              <input
                id="solar-lat"
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="solar-lng" className="block text-sm font-medium mb-1">ลองจิจูด (Lng)</label>
              <input
                id="solar-lng"
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="solar-utc" className="block text-sm font-medium mb-1">เขตเวลา (UTC+)</label>
              <input
                id="solar-utc"
                type="number"
                step="0.5"
                value={utcOffset}
                onChange={(e) => setUtcOffset(Number(e.target.value) || 0)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <ResultBox
          title={`ตารางแสงอาทิตย์ & Golden Hour (${solar.dateStr})`}
          copyText={`พระอาทิตย์ขึ้น: ${solar.sunrise ?? '—'}\nGolden Hour เช้า: ${solar.morningGoldenHour ?? '—'}\nเที่ยงสุริยคติ: ${solar.solarNoon}\nGolden Hour เย็น: ${solar.eveningGoldenHour ?? '—'}\nพระอาทิตย์ตก: ${solar.sunset ?? '—'}`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
            <div className="rounded-lg bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3">
              <p className="text-xs text-amber-800 dark:text-amber-300">พระอาทิตย์ขึ้น</p>
              <p className="text-xl font-bold text-amber-900 dark:text-amber-100">{solar.sunrise ?? '—'} น.</p>
            </div>
            <div className="rounded-lg bg-orange-50/80 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 p-3">
              <p className="text-xs text-orange-800 dark:text-orange-300">พระอาทิตย์ตก</p>
              <p className="text-xl font-bold text-orange-900 dark:text-orange-100">{solar.sunset ?? '—'} น.</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-slate-500">ความยาวกลางวัน</p>
              <p className="text-lg font-bold">{dayHours} ชม. {dayMins} นาที</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-slate-500">Golden Hour เช้า</p>
              <p className="font-semibold">{solar.morningGoldenHour ?? '—'}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-slate-500">Golden Hour เย็น (ถ่ายภาพสวย)</p>
              <p className="font-semibold text-amber-700 dark:text-amber-400">{solar.eveningGoldenHour ?? '—'}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3">
              <p className="text-xs text-slate-500">Blue Hour เย็น / เที่ยงวัน</p>
              <p className="font-semibold">{solar.eveningBlueHour ?? '—'} (เที่ยง {solar.solarNoon})</p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
