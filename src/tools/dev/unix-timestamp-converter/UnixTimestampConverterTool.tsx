import { useEffect, useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';

export default function UnixTimestampConverterTool() {
  const tool = getToolBySlug('unix-timestamp-converter')!;
  const [nowSec, setNowSec] = useState(() => Math.floor(Date.now() / 1000));
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<'s' | 'ms'>('s');
  const [isoInput, setIsoInput] = useState(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  });

  useEffect(() => {
    const id = window.setInterval(() => setNowSec(Math.floor(Date.now() / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);

  const tsConverted = useMemo(() => {
    if (!tsInput.trim()) return null;
    const num = Number(tsInput.trim());
    if (!Number.isFinite(num)) return { error: 'กรุณากรอก Unix Timestamp เป็นตัวเลข' };
    const ms = unit === 's' ? num * 1000 : num;
    const d = new Date(ms);
    if (Number.isNaN(d.getTime())) return { error: 'Timestamp อยู่นอกช่วงวันที่ที่ถูกต้อง' };
    return {
      thaiDateTime: new Intl.DateTimeFormat('th-TH-u-ca-buddhist', {
        dateStyle: 'full',
        timeStyle: 'medium',
        timeZone: 'Asia/Bangkok',
      }).format(d),
      isoUtc: d.toISOString(),
      seconds: Math.floor(ms / 1000),
      milliseconds: Math.round(ms),
    };
  }, [tsInput, unit]);

  const isoConverted = useMemo(() => {
    if (!isoInput) return null;
    const d = new Date(isoInput);
    if (Number.isNaN(d.getTime())) return null;
    return {
      seconds: Math.floor(d.getTime() / 1000),
      milliseconds: d.getTime(),
      isoUtc: d.toISOString(),
    };
  }, [isoInput]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/70 dark:bg-teal-950/30 p-4">
          <div>
            <p className="text-xs text-teal-800 dark:text-teal-300">Unix Timestamp ปัจจุบัน (วินาที)</p>
            <p className="font-mono-code text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-400">{nowSec}</p>
          </div>
          <div className="flex items-center gap-2">
            <CopyButton text={String(nowSec)} label="คัดลอกเวลาปัจจุบัน" size="sm" />
            <button
              type="button"
              onClick={() => {
                setUnit('s');
                setTsInput(String(nowSec));
              }}
              className="rounded-lg border border-teal-600 px-3 py-1.5 text-xs font-medium text-teal-700 dark:text-teal-300 hover:bg-teal-100/50"
            >
              ใส่เวลาปัจจุบัน
            </button>
          </div>
        </div>

        {/* Timestamp -> Date */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">แปลง Unix Timestamp → วันที่เวลา</h2>
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_180px] gap-3">
            <input
              type="text"
              aria-label="กรอกค่า Unix Timestamp"
              value={tsInput}
              onChange={(e) => setTsInput(e.target.value)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 font-mono-code text-sm"
            />
            <select
              aria-label="หน่วยของ Timestamp"
              value={unit}
              onChange={(e) => setUnit(e.target.value as 's' | 'ms')}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              <option value="s">วินาที (Seconds - 10 หลัก)</option>
              <option value="ms">มิลลิวินาที (Milliseconds - 13 หลัก)</option>
            </select>
          </div>

          {tsConverted && 'error' in tsConverted ? (
            <ErrorBox message={tsConverted.error} />
          ) : (
            tsConverted && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                  <p className="text-xs text-slate-500">เวลาประเทศไทย (พ.ศ. Asia/Bangkok)</p>
                  <p className="mt-1 font-medium text-slate-900 dark:text-white">{tsConverted.thaiDateTime}</p>
                </div>
                <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                  <p className="text-xs text-slate-500">ISO 8601 (UTC)</p>
                  <p className="mt-1 font-mono-code text-slate-900 dark:text-white">{tsConverted.isoUtc}</p>
                </div>
              </div>
            )
          )}
        </div>

        {/* Date -> Timestamp */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">แปลงวันที่เวลา → Unix Timestamp</h2>
          <input
            type="datetime-local"
            step="1"
            aria-label="เลือกวันเวลาที่ต้องการแปลง"
            value={isoInput}
            onChange={(e) => setIsoInput(e.target.value)}
            className="w-full sm:w-80 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
          />
          {isoConverted && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                <div>
                  <p className="text-xs text-slate-500">Unix Seconds</p>
                  <p className="font-mono-code font-bold text-slate-900 dark:text-white">{isoConverted.seconds}</p>
                </div>
                <CopyButton text={String(isoConverted.seconds)} size="sm" />
              </div>
              <div className="flex items-center justify-between rounded-lg bg-slate-50 dark:bg-slate-950 p-3">
                <div>
                  <p className="text-xs text-slate-500">Unix Milliseconds</p>
                  <p className="font-mono-code font-bold text-slate-900 dark:text-white">{isoConverted.milliseconds}</p>
                </div>
                <CopyButton text={String(isoConverted.milliseconds)} size="sm" />
              </div>
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  );
}
