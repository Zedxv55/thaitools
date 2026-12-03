import { useEffect, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';
import { bpmToIntervalMs, calculateTapBpm } from '../../../utils/audioStudioUtils';

export default function MetronomeTapBpmTool() {
  const tool = getToolBySlug('metronome-tap-bpm')!;
  const [bpm, setBpm] = useState(100);
  const [beatsPerBar, setBeatsPerBar] = useState(4);
  const [running, setRunning] = useState(false);
  const [activeBeat, setActiveBeat] = useState(0);
  const [tapTimes, setTapTimes] = useState<number[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const beatCountRef = useRef(0);

  const playClick = (accent: boolean) => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = audioCtxRef.current ?? new AudioCtx();
    audioCtxRef.current = ctx;
    if (ctx.state === 'suspended') void ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.setValueAtTime(accent ? 1100 : 760, ctx.currentTime);
    gain.gain.setValueAtTime(accent ? 0.35 : 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.065);
  };

  useEffect(() => {
    if (!running) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      setActiveBeat(0);
      beatCountRef.current = 0;
      return;
    }

    const tick = () => {
      const idx = beatCountRef.current % beatsPerBar;
      setActiveBeat(idx + 1);
      playClick(idx === 0);
      beatCountRef.current += 1;
    };

    tick();
    timerRef.current = window.setInterval(tick, bpmToIntervalMs(bpm));
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [running, bpm, beatsPerBar]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      void audioCtxRef.current?.close();
    };
  }, []);

  const handleTap = () => {
    const now = performance.now();
    const updated = [...tapTimes.filter((t) => now - t < 3500), now];
    setTapTimes(updated);
    const calculated = calculateTapBpm(updated);
    if (calculated) setBpm(calculated);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-5">
          <div className="flex items-center justify-center gap-3">
            {Array.from({ length: beatsPerBar }, (_, idx) => (
              <div
                key={idx}
                className={`h-6 w-6 rounded-full transition-transform ${
                  activeBeat === idx + 1
                    ? idx === 0
                      ? 'bg-amber-500 scale-125'
                      : 'bg-teal-500 scale-115'
                    : 'bg-slate-300 dark:bg-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="text-5xl font-extrabold font-mono text-slate-900 dark:text-white tabular-nums">
            {bpm} <span className="text-xl font-semibold text-teal-600">BPM</span>
          </div>

          <input
            type="range"
            min={40}
            max={240}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="ความเร็ว BPM"
            className="w-full max-w-md accent-teal-600"
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white ${
                running ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {running ? <Square className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? 'หยุดเมโทรนอม' : 'เริ่มให้จังหวะ'}
            </button>

            <button
              type="button"
              onClick={handleTap}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              เคาะวัดจังหวะ (Tap Tempo)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[2, 3, 4, 6].map((beats) => (
            <button
              key={beats}
              type="button"
              onClick={() => setBeatsPerBar(beats)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-medium ${
                beatsPerBar === beats
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/50 text-teal-800 dark:text-teal-200'
                  : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              จังหวะ {beats}/4
            </button>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
