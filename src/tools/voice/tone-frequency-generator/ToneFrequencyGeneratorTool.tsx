import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { encodeWavPcm16 } from '../../../utils/mediaUtils';
import {
  STANDARD_AUDIO_FREQUENCIES,
  clampFrequency,
  type WaveformShape,
} from '../../../utils/audioStudioUtils';

export default function ToneFrequencyGeneratorTool() {
  const tool = getToolBySlug('tone-frequency-generator')!;
  const [freq, setFreq] = useState(440);
  const [wave, setWave] = useState<WaveformShape>('sine');
  const [volume, setVolume] = useState(0.25);
  const [isPlaying, setIsPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (oscRef.current && ctxRef.current) {
      oscRef.current.frequency.setValueAtTime(freq, ctxRef.current.currentTime);
      oscRef.current.type = wave;
    }
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.02);
    }
  }, [freq, wave, volume]);

  useEffect(() => {
    return () => {
      oscRef.current?.stop();
      void ctxRef.current?.close();
    };
  }, []);

  const togglePlay = async () => {
    if (isPlaying) {
      oscRef.current?.stop();
      oscRef.current?.disconnect();
      oscRef.current = null;
      setIsPlaying(false);
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = ctxRef.current ?? new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === 'suspended') await ctx.resume();

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    oscRef.current = osc;
    gainRef.current = gain;
    setIsPlaying(true);
  };

  const buildToneWav = () => {
    const sr = 44100;
    const dur = 3;
    const len = sr * dur;
    const samples = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const phase = (t * freq) % 1;
      let val = 0;
      if (wave === 'sine') val = Math.sin(2 * Math.PI * freq * t);
      else if (wave === 'square') val = phase < 0.5 ? 1 : -1;
      else if (wave === 'triangle') val = 1 - 4 * Math.abs(Math.round(phase - 0.25) - (phase - 0.25));
      else val = 2 * phase - 1;
      samples[i] = val * volume;
    }
    const wavBytes = encodeWavPcm16(samples, sr, 1);
    return new Blob([wavBytes.slice().buffer], { type: 'audio/wav' });
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-4">
          <div className="text-4xl sm:text-5xl font-extrabold font-mono text-teal-700 dark:text-teal-400 tabular-nums">
            {freq.toLocaleString('en-US')} <span className="text-xl font-semibold">Hz</span>
          </div>

          <input
            type="range"
            min={20}
            max={16000}
            step={1}
            value={Math.min(16000, freq)}
            onChange={(e) => setFreq(clampFrequency(Number(e.target.value)))}
            aria-label="ความถี่คลื่นเสียง Hz"
            className="w-full max-w-xl accent-teal-600"
          />

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void togglePlay()}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors ${
                isPlaying ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {isPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {isPlaying ? 'หยุดเสียง' : 'เล่นคลื่นเสียง'}
            </button>

            <DownloadButton
              blob={buildToneWav()}
              filename={`tone-${freq}hz-${wave}.wav`}
              label="บันทึกเป็นไฟล์ 3 วินาที (.WAV)"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label htmlFor="tone-input" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระบุความถี่ตรง (20 – 20,000 Hz)
            </label>
            <input
              id="tone-input"
              type="number"
              min={20}
              max={20000}
              value={freq}
              onChange={(e) => setFreq(clampFrequency(Number(e.target.value)))}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm font-mono text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="tone-wave" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              รูปแบบคลื่น (Waveform)
            </label>
            <select
              id="tone-wave"
              value={wave}
              onChange={(e) => setWave(e.target.value as WaveformShape)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="sine">Sine (นุ่มนวล มาตรฐานจูนเนอร์)</option>
              <option value="square">Square (คลื่นสี่เหลี่ยม 8-bit)</option>
              <option value="triangle">Triangle (อุ่นคม)</option>
              <option value="sawtooth">Sawtooth (ฟันเลื่อย ฮาร์มอนิกสูง)</option>
            </select>
          </div>

          <div>
            <label htmlFor="tone-vol" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระดับความดัง ({Math.round(volume * 100)}%)
            </label>
            <input
              id="tone-vol"
              type="range"
              min={0.02}
              max={0.8}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full mt-2 accent-teal-600"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">ความถี่มาตรฐานที่นิยมทดสอบ</p>
          <div className="flex flex-wrap gap-2">
            {STANDARD_AUDIO_FREQUENCIES.map((preset) => (
              <button
                key={preset.hz}
                type="button"
                onClick={() => setFreq(preset.hz)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-teal-500"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
