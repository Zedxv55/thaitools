import { useCallback, useEffect, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';

type Phase = 'focus' | 'shortBreak' | 'longBreak';

const PHASE_CONFIG: Record<Phase, { label: string; minutes: number }> = {
  focus: { label: 'ช่วงโฟกัสงาน (Focus)', minutes: 25 },
  shortBreak: { label: 'พักสั้น (Short Break)', minutes: 5 },
  longBreak: { label: 'พักยาว (Long Break)', minutes: 15 },
};

function playChimeBeep() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.14 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.14);
      osc.stop(ctx.currentTime + i * 0.14 + 0.35);
    });
  } catch {
    // Ignore audio context blocked errors
  }
}

export default function PomodoroFocusTimerTool() {
  const tool = getToolBySlug('pomodoro-focus-timer')!;
  const [phase, setPhase] = useState<Phase>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(PHASE_CONFIG.focus.minutes * 60);
  const [running, setRunning] = useState<boolean>(false);
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const switchPhase = useCallback((next: Phase, autoStart = false) => {
    setPhase(next);
    setSecondsLeft(PHASE_CONFIG[next].minutes * 60);
    setRunning(autoStart);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (soundEnabled) playChimeBeep();
          setRunning(false);
          if (phase === 'focus') {
            setCompletedSessions((c) => c + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, phase, soundEnabled]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const totalSecs = PHASE_CONFIG[phase].minutes * 60;
  const progress = totalSecs > 0 ? Math.round(((totalSecs - secondsLeft) / totalSecs) * 100) : 0;

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap justify-center gap-2">
          {(Object.keys(PHASE_CONFIG) as Phase[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => switchPhase(key, false)}
              className={`rounded-xl px-4 py-2 text-sm font-medium ${
                phase === key
                  ? 'bg-teal-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {PHASE_CONFIG[key].label} ({PHASE_CONFIG[key].minutes} น.)
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-8 text-center space-y-5">
          <div className="text-sm font-medium text-teal-700 dark:text-teal-300">{PHASE_CONFIG[phase].label}</div>
          <div className="text-6xl sm:text-7xl font-bold font-mono tracking-tight text-slate-900 dark:text-white">
            {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
          </div>

          <div className="max-w-md mx-auto h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-teal-600 transition-all duration-300" style={{ width: `${progress}%` }} />
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="rounded-xl bg-teal-600 hover:bg-teal-700 px-6 py-2.5 text-sm font-semibold text-white"
            >
              {running ? 'หยุดชั่วคราว' : secondsLeft === 0 ? 'เริ่มใหม่' : 'เริ่มจับเวลา'}
            </button>
            <button
              type="button"
              onClick={() => switchPhase(phase, false)}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-2.5 text-sm font-medium"
            >
              รีเซ็ต
            </button>
            <button
              type="button"
              onClick={playChimeBeep}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 text-xs font-medium"
            >
              ทดสอบเสียงแจ้งเตือน
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs text-slate-600 dark:text-slate-400">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={soundEnabled} onChange={(e) => setSoundEnabled(e.target.checked)} className="accent-teal-600 rounded" />
              เปิดเสียงแจ้งเตือนเมื่อหมดเวลา (Web Audio API)
            </label>
            <span>รอบโฟกัสที่ทำสำเร็จวันนี้: <strong className="text-teal-700 dark:text-teal-300">{completedSessions}</strong> รอบ</span>
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
