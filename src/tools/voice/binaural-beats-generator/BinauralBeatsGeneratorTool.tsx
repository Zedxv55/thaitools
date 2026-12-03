import { useEffect, useRef, useState } from 'react';
import { Headphones, Play, Square } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

const BRAINWAVE_PRESETS = [
  { id: 'delta', label: 'Delta 2 Hz (หลับลึก / พักผ่อน)', carrier: 180, beat: 2 },
  { id: 'theta', label: 'Theta 6 Hz (ทำสมาธิ / ผ่อนคลายลึก)', carrier: 200, beat: 6 },
  { id: 'alpha', label: 'Alpha 10 Hz (สงบ / อ่านหนังสือสบาย)', carrier: 220, beat: 10 },
  { id: 'beta', label: 'Beta 16 Hz (ตื่นตัว / โฟกัสงาน)', carrier: 240, beat: 16 },
  { id: 'gamma', label: 'Gamma 40 Hz (สมาธิขั้นสูง / วิเคราะห์)', carrier: 250, beat: 40 },
] as const;

export default function BinauralBeatsGeneratorTool() {
  const tool = getToolBySlug('binaural-beats-generator')!;
  const [carrierHz, setCarrierHz] = useState(220);
  const [beatHz, setBeatHz] = useState(10);
  const [volume, setVolume] = useState(0.25);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const oscLRef = useRef<OscillatorNode | null>(null);
  const oscRRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const stopAudio = () => {
    try {
      oscLRef.current?.stop();
      oscRRef.current?.stop();
      void ctxRef.current?.close();
    } catch {
      // ignore stop race
    }
    oscLRef.current = null;
    oscRRef.current = null;
    ctxRef.current = null;
    setPlaying(false);
  };

  useEffect(() => {
    return () => stopAudio();
  }, []);

  useEffect(() => {
    if (!playing || !oscLRef.current || !oscRRef.current || !gainRef.current) return;
    oscLRef.current.frequency.value = carrierHz;
    oscRRef.current.frequency.value = carrierHz + beatHz;
    gainRef.current.gain.value = volume;
  }, [carrierHz, beatHz, volume, playing]);

  const startAudio = () => {
    stopAudio();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const merger = ctx.createChannelMerger(2);
    const gain = ctx.createGain();
    gain.gain.value = volume;

    const oscL = ctx.createOscillator();
    const oscR = ctx.createOscillator();
    oscL.type = 'sine';
    oscR.type = 'sine';
    oscL.frequency.value = carrierHz;
    oscR.frequency.value = carrierHz + beatHz;

    oscL.connect(merger, 0, 0);
    oscR.connect(merger, 0, 1);
    merger.connect(gain);
    gain.connect(ctx.destination);
    oscL.start();
    oscR.start();

    ctxRef.current = ctx;
    oscLRef.current = oscL;
    oscRRef.current = oscR;
    gainRef.current = gain;
    setPlaying(true);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="rounded-xl border border-teal-200 dark:border-teal-900 bg-teal-50/70 dark:bg-teal-950/30 p-3 text-xs text-teal-900 dark:text-teal-200 flex items-center gap-2">
          <Headphones className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>แนะนำสวมหูฟังซ้าย-ขวา (Stereo Headphones) เพื่อให้สมองรับความต่างคลื่น {beatHz} Hz ระหว่างหูซ้าย ({carrierHz} Hz) และหูขวา ({carrierHz + beatHz} Hz)</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {BRAINWAVE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setCarrierHz(p.carrier);
                setBeatHz(p.beat);
              }}
              className="px-3 py-1.5 rounded-lg text-xs border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="bb-carrier" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ความถี่พื้นฐานหูซ้าย (Carrier Hz): {carrierHz} Hz
            </label>
            <input id="bb-carrier" type="range" min="100" max="500" step="5" value={carrierHz} onChange={(e) => setCarrierHz(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <label htmlFor="bb-beat" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ผลต่างคลื่นสมอง (Beat Hz): {beatHz} Hz
            </label>
            <input id="bb-beat" type="range" min="1" max="45" step="0.5" value={beatHz} onChange={(e) => setBeatHz(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <label htmlFor="bb-vol" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระดับความดัง: {Math.round(volume * 100)}%
            </label>
            <input id="bb-vol" type="range" min="0.05" max="0.6" step="0.05" value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
        </div>
        <ResultBox
          title="สังเคราะห์เสียงสเตอริโอ Binaural Beats (Web Audio API)"
          copyText={`Binaural Beats: หูซ้าย ${carrierHz} Hz / หูขวา ${carrierHz + beatHz} Hz (Beat ${beatHz} Hz)`}
        >
          <div className="flex flex-wrap items-center gap-3">
            {!playing ? (
              <button type="button" onClick={startAudio} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
                <Play className="h-4 w-4" aria-hidden="true" />
                เริ่มเล่น Binaural Beats
              </button>
            ) : (
              <button type="button" onClick={stopAudio} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold">
                <Square className="h-4 w-4" aria-hidden="true" />
                หยุดเสียง
              </button>
            )}
            <span className="text-xs font-mono text-slate-600 dark:text-slate-300">
              L: {carrierHz} Hz • R: {carrierHz + beatHz} Hz • Δ = {beatHz} Hz
            </span>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
