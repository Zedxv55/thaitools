import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

type Phase = 'idle' | 'work' | 'rest' | 'done';

export default function HiitTabataTimerTool() {
  const tool = getToolBySlug('hiit-tabata-timer')!;
  const [workSec, setWorkSec] = useState(20);
  const [restSec, setRestSec] = useState(10);
  const [rounds, setRounds] = useState(8);
  const [muted, setMuted] = useState(false);

  const [phase, setPhase] = useState<Phase>('idle');
  const [currentRound, setCurrentRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(20);
  const [running, setRunning] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = useCallback(
    (freq: number, durationMs = 140) => {
      if (muted || typeof window === 'undefined') return;
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') void ctx.resume();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationMs / 1000);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + durationMs / 1000);
      } catch {
        // Ignore audio context block when autoplay policy prevents playback
      }
    },
    [muted],
  );

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) {
          if (prev <= 4) playBeep(520, 80);
          return prev - 1;
        }
        // Phase transition
        if (phase === 'work') {
          if (currentRound >= rounds) {
            setPhase('done');
            setRunning(false);
            playBeep(980, 420);
            return 0;
          }
          if (restSec > 0) {
            setPhase('rest');
            playBeep(440, 220);
            return restSec;
          }
          setCurrentRound((r) => r + 1);
          playBeep(880, 220);
          return workSec;
        }
        if (phase === 'rest') {
          setPhase('work');
          setCurrentRound((r) => r + 1);
          playBeep(880, 240);
          return workSec;
        }
        return 0;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phase, currentRound, rounds, workSec, restSec, playBeep]);

  const startTimer = () => {
    if (phase === 'idle' || phase === 'done') {
      setPhase('work');
      setCurrentRound(1);
      setSecondsLeft(workSec);
      playBeep(880, 220);
    }
    setRunning(true);
  };

  const resetTimer = () => {
    setRunning(false);
    setPhase('idle');
    setCurrentRound(1);
    setSecondsLeft(workSec);
  };

  const totalSec = rounds * workSec + Math.max(0, rounds - 1) * restSec;
  const totalMinStr = `${Math.floor(totalSec / 60)} นาที ${totalSec % 60} วินาที`;

  const phaseBannerClass =
    phase === 'work'
      ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200'
      : phase === 'rest'
        ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
        : phase === 'done'
          ? 'bg-teal-50 dark:bg-teal-950/40 border-teal-300 dark:border-teal-800 text-teal-800 dark:text-teal-200'
          : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200';

  const phaseLabel =
    phase === 'work'
      ? 'ช่วงออกกำลังเต็มกำลัง (WORK)'
      : phase === 'rest'
        ? 'ช่วงพักหายใจ (REST)'
        : phase === 'done'
          ? 'จบครบทุกรอบเรียบร้อย!'
          : 'พร้อมเริ่ม Tabata / HIIT';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="hiit-work" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เวลาฝึก / รอบ (วินาที)
            </label>
            <input
              id="hiit-work"
              type="number"
              min="5"
              max="300"
              disabled={running}
              value={workSec}
              onChange={(e) => {
                const v = Math.max(5, Number(e.target.value));
                setWorkSec(v);
                if (phase === 'idle') setSecondsLeft(v);
              }}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="hiit-rest" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เวลาพัก / รอบ (วินาที)
            </label>
            <input
              id="hiit-rest"
              type="number"
              min="0"
              max="180"
              disabled={running}
              value={restSec}
              onChange={(e) => setRestSec(Math.max(0, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white disabled:opacity-60"
            />
          </div>
          <div>
            <label htmlFor="hiit-rounds" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              จำนวนรอบ (Rounds)
            </label>
            <input
              id="hiit-rounds"
              type="number"
              min="1"
              max="30"
              disabled={running}
              value={rounds}
              onChange={(e) => setRounds(Math.max(1, Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white disabled:opacity-60"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Tabata มาตรฐาน (20/10 × 8)', w: 20, r: 10, n: 8 },
            { label: 'HIIT 30/30 × 10 รอบ', w: 30, r: 30, n: 10 },
            { label: 'EMOM เบื้องต้น (40/20 × 6)', w: 40, r: 20, n: 6 },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              disabled={running}
              onClick={() => {
                setWorkSec(preset.w);
                setRestSec(preset.r);
                setRounds(preset.n);
                setPhase('idle');
                setCurrentRound(1);
                setSecondsLeft(preset.w);
              }}
              className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 disabled:opacity-50"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <ResultBox
          title={`ตัวจับเวลา HIIT / Tabata (รวม ${totalMinStr})`}
          copyText={`โปรแกรม HIIT: ฝึก ${workSec}s / พัก ${restSec}s × ${rounds} รอบ (รวม ${totalMinStr})`}
        >
          <div className={`rounded-2xl border p-6 text-center space-y-3 ${phaseBannerClass}`}>
            <div className="text-xs font-semibold uppercase tracking-wider">{phaseLabel}</div>
            <div className="text-6xl font-bold font-mono tabular-nums">
              {String(secondsLeft).padStart(2, '0')}s
            </div>
            <div className="text-sm font-medium">
              รอบที่ {currentRound} / {rounds}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              {!running ? (
                <button
                  type="button"
                  onClick={startTimer}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  {phase === 'idle' || phase === 'done' ? 'เริ่มจับเวลา' : 'ทำต่อ'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setRunning(false)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm"
                >
                  <Pause className="h-4 w-4" aria-hidden="true" />
                  หยุดชั่วคราว
                </button>
              )}
              <button
                type="button"
                onClick={resetTimer}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm font-medium"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                รีเซ็ต
              </button>
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'เปิดเสียงแจ้งเตือน' : 'ปิดเสียงแจ้งเตือน'}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-sm"
              >
                {muted ? <VolumeX className="h-4 w-4" aria-hidden="true" /> : <Volume2 className="h-4 w-4" aria-hidden="true" />}
                {muted ? 'ปิดเสียง' : 'มีเสียงสัญญาณ'}
              </button>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
