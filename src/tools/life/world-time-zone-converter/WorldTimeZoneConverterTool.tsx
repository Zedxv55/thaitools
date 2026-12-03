import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';

const TIMEZONES = [
  { id: 'Asia/Bangkok', label: 'ไทย — กรุงเทพฯ (ICT, UTC+7)' },
  { id: 'Asia/Tokyo', label: 'ญี่ปุ่น — โตเกียว (JST, UTC+9)' },
  { id: 'Asia/Seoul', label: 'เกาหลีใต้ — โซล (KST, UTC+9)' },
  { id: 'Asia/Singapore', label: 'สิงคโปร์ (SGT, UTC+8)' },
  { id: 'Asia/Taipei', label: 'ไต้หวัน — ไทเป (CST, UTC+8)' },
  { id: 'Europe/London', label: 'สหราชอาณาจักร — ลอนดอน (GMT/BST)' },
  { id: 'Europe/Paris', label: 'ฝรั่งเศส / เยอรมนี (CET/CEST)' },
  { id: 'America/New_York', label: 'สหรัฐอเมริกา — นิวยอร์ก (EST/EDT)' },
  { id: 'America/Los_Angeles', label: 'สหรัฐอเมริกา — ลอสแอนเจลิส (PST/PDT)' },
  { id: 'Australia/Sydney', label: 'ออสเตรเลีย — ซิดนีย์ (AEST/AEDT)' },
  { id: 'UTC', label: 'เวลามาตรฐานสากล (UTC+0)' },
] as const;

export default function WorldTimeZoneConverterTool() {
  const tool = getToolBySlug('world-time-zone-converter')!;
  const [bangkokTime, setBangkokTime] = useState<string>(() => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  });
  const [targetTz, setTargetTz] = useState<string>('America/New_York');

  const baseDate = useMemo(() => {
    // Parse input as Asia/Bangkok (UTC+7)
    const m = bangkokTime.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
    if (!m) return new Date();
    const utcMs = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4]) - 7, Number(m[5]));
    return new Date(utcMs);
  }, [bangkokTime]);

  const rows = useMemo(() => {
    return TIMEZONES.map((tz) => {
      const fmt = new Intl.DateTimeFormat('th-TH', {
        timeZone: tz.id,
        dateStyle: 'medium',
        timeStyle: 'short',
        hour12: false,
      }).format(baseDate);
      return { ...tz, formatted: fmt };
    });
  }, [baseDate]);

  const selectedRow = rows.find((r) => r.id === targetTz) ?? rows[0];

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tz-bkk" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เวลาประเทศไทย (ICT UTC+7)
            </label>
            <input
              id="tz-bkk"
              type="datetime-local"
              value={bangkokTime}
              onChange={(e) => setBangkokTime(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="tz-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              เขตเวลาปลายทางที่ต้องการเทียบ
            </label>
            <select
              id="tz-target"
              value={targetTz}
              onChange={(e) => setTargetTz(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm"
            >
              {TIMEZONES.map((tz) => (
                <option key={tz.id} value={tz.id}>{tz.label}</option>
              ))}
            </select>
          </div>
        </div>

        <ResultBox
          title={`เวลาที่ ${selectedRow.label}`}
          actions={<CopyButton text={`${selectedRow.label}: ${selectedRow.formatted}`} label="คัดลอกเวลา" />}
        >
          <div className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 p-4 mb-5">
            <div className="text-xs text-teal-700 dark:text-teal-300">วันและเวลาปลายทาง</div>
            <div className="mt-1 text-2xl font-bold text-teal-800 dark:text-teal-200">{selectedRow.formatted}</div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {rows.map((row) => (
              <div
                key={row.id}
                className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                  row.id === targetTz
                    ? 'border-teal-500 bg-teal-50/40 dark:bg-teal-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <div>
                  <div className="text-xs text-slate-500">{row.label}</div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{row.formatted}</div>
                </div>
                <CopyButton text={row.formatted} label="คัดลอก" />
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
