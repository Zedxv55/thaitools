import { useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ResultBox, ToolLayout } from '../../../components/shared';

function getDefaultTarget(): string {
  const nextYear = new Date().getFullYear() + 1;
  return `${nextYear}-01-01T00:00`;
}

export default function CountdownTimerGeneratorTool() {
  const tool = getToolBySlug('countdown-timer-generator')!;
  const [eventName, setEventName] = useState<string>('วันขึ้นปีใหม่');
  const [targetDateTime, setTargetDateTime] = useState<string>(getDefaultTarget);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const targetMs = new Date(targetDateTime).getTime();
  const isValid = Number.isFinite(targetMs);
  const diffMs = isValid ? targetMs - nowMs : 0;
  const isPast = diffMs <= 0;
  const absSec = Math.floor(Math.abs(diffMs) / 1000);
  const days = Math.floor(absSec / 86400);
  const hours = Math.floor((absSec % 86400) / 3600);
  const minutes = Math.floor((absSec % 3600) / 60);
  const seconds = absSec % 60;

  const summary = isValid
    ? `${eventName}: ${isPast ? 'ผ่านมาแล้ว' : 'เหลือเวลาอีก'} ${days} วัน ${hours} ชั่วโมง ${minutes} นาที ${seconds} วินาที`
    : '';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="cd-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">ชื่อวันสำคัญ / เป้าหมาย</label>
            <input id="cd-name" type="text" value={eventName} onChange={(e) => setEventName(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="cd-target" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">วันและเวลาเป้าหมาย</label>
            <input id="cd-target" type="datetime-local" value={targetDateTime} onChange={(e) => setTargetDateTime(e.target.value)} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'วันขึ้นปีใหม่', val: `${new Date().getFullYear() + 1}-01-01T00:00` },
            { label: 'สงกรานต์ปีหน้า', val: `${new Date().getFullYear() + 1}-04-13T00:00` },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setEventName(preset.label);
                setTargetDateTime(preset.val);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium hover:border-teal-500"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {isValid && (
          <ResultBox
            title={`${eventName || 'เป้าหมายของคุณ'} (${isPast ? 'ผ่านไปแล้ว' : 'กำลังนับถอยหลัง'})`}
            actions={<CopyButton text={summary} label="คัดลอกเวลานับถอยหลัง" />}
          >
            <div className="grid grid-cols-4 gap-3 text-center">
              {[
                ['วัน', days],
                ['ชั่วโมง', hours],
                ['นาที', minutes],
                ['วินาที', seconds],
              ].map(([label, value]) => (
                <div key={String(label)} className="rounded-xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 py-4 px-2">
                  <div className="text-2xl sm:text-3xl font-bold font-mono text-teal-800 dark:text-teal-200">
                    {String(value).padStart(2, '0')}
                  </div>
                  <div className="mt-1 text-xs text-teal-700 dark:text-teal-300">{label}</div>
                </div>
              ))}
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
