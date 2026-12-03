import { useEffect, useMemo, useRef, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { morseToText, textToMorse } from '../../../utils/thaiTextAdvanced';

export default function MorseCodeTranslatorTool() {
  const tool = getToolBySlug('morse-code-translator')!;
  const [mode, setMode] = useState<'text-to-morse' | 'morse-to-text'>('text-to-morse');
  const [input, setInput] = useState('SOS THAITOOLS 2026');
  const [wpm, setWpm] = useState(16);
  const [isPlaying, setIsPlaying] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const stopFlagRef = useRef(false);

  const output = useMemo(
    () => (mode === 'text-to-morse' ? textToMorse(input) : morseToText(input)),
    [input, mode],
  );
  const playableMorse = mode === 'text-to-morse' ? output : input;

  useEffect(() => {
    return () => {
      stopFlagRef.current = true;
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  const stopAudio = () => {
    stopFlagRef.current = true;
    setIsPlaying(false);
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
  };

  const playMorse = async () => {
    if (!playableMorse.trim()) return;
    stopAudio();
    stopFlagRef.current = false;
    setIsPlaying(true);

    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setIsPlaying(false);
      return;
    }

    const ctx = new AudioCtx();
    audioCtxRef.current = ctx;
    const unitMs = Math.round(1200 / wpm);
    const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

    const beep = async (durationMs: number) => {
      if (stopFlagRef.current) return;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 650;
      gain.gain.setValueAtTime(0.18, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      await sleep(durationMs);
      osc.stop();
    };

    for (const ch of playableMorse.trim()) {
      if (stopFlagRef.current) break;
      if (ch === '.') {
        await beep(unitMs);
        await sleep(unitMs);
      } else if (ch === '-') {
        await beep(unitMs * 3);
        await sleep(unitMs);
      } else if (ch === '/') {
        await sleep(unitMs * 4);
      } else if (ch === ' ') {
        await sleep(unitMs * 2);
      }
    }

    if (!stopFlagRef.current) {
      setIsPlaying(false);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setMode('text-to-morse')}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'text-to-morse'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              ข้อความ → รหัสมอร์ส
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('morse-to-text');
                if (mode === 'text-to-morse' && output) setInput(output);
              }}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                mode === 'morse-to-text'
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              รหัสมอร์ส → ข้อความ
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
              <span>ความเร็ว ({wpm} WPM):</span>
              <input
                type="range"
                min={8}
                max={28}
                value={wpm}
                onChange={(e) => setWpm(Number(e.target.value))}
                className="w-24 accent-teal-600"
              />
            </label>
            {isPlaying ? (
              <button
                type="button"
                onClick={stopAudio}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white"
              >
                <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>หยุดเสียง</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void playMorse()}
                disabled={!playableMorse.trim()}
                className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-white disabled:opacity-40"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>เล่นเสียงรหัสมอร์ส</span>
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="morse-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            {mode === 'text-to-morse' ? 'ข้อความภาษาอังกฤษหรือตัวเลข (A-Z, 0-9)' : 'รหัสมอร์ส (ใช้ . และ - คั่นคำด้วย /)'}
          </label>
          <textarea
            id="morse-input"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        <ResultBox
          title={mode === 'text-to-morse' ? 'ผลลัพธ์รหัสมอร์ส (. - /)' : 'ข้อความที่ถอดรหัสได้'}
          value={output}
          mono
        />
      </div>
    </ToolLayout>
  );
}
