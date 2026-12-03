import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ToolLayout } from '../../../components/shared';
import { encodeWavPcm16 } from '../../../utils/mediaUtils';
import { generateNoiseSamples, type NoiseColor } from '../../../utils/audioStudioUtils';

const NOISE_INFO: Record<NoiseColor, { title: string; desc: string }> = {
  white: { title: 'White Noise', desc: 'ความถี่สม่ำเสมอทุกย่าน ช่วยกลบเสียงพูดคุยรอบข้างได้ดี' },
  pink: { title: 'Pink Noise', desc: 'นุ่มนวลคล้ายเสียงฝนตกหรือลมธรรมชาติ เหมาะสำหรับอ่านหนังสือ' },
  brown: { title: 'Brown Noise', desc: 'โทนทุ้มลึกคล้ายเสียงน้ำตกหรือฟ้าร้องไกล ๆ ช่วยผ่อนคลายหลับง่าย' },
};

export default function AmbientNoiseGeneratorTool() {
  const tool = getToolBySlug('ambient-noise-generator')!;
  const [noiseColor, setNoiseColor] = useState<NoiseColor>('pink');
  const [volume, setVolume] = useState(0.35);
  const [playing, setPlaying] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const srcRef = useRef<AudioBufferSourceNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    if (gainRef.current && ctxRef.current) {
      gainRef.current.gain.setTargetAtTime(volume, ctxRef.current.currentTime, 0.04);
    }
  }, [volume]);

  useEffect(() => {
    return () => {
      srcRef.current?.stop();
      void ctxRef.current?.close();
    };
  }, []);

  const startPlayback = async (targetColor: NoiseColor) => {
    srcRef.current?.stop();
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = ctxRef.current ?? new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === 'suspended') await ctx.resume();

    const bufferSeconds = 4;
    const samples = generateNoiseSamples(targetColor, ctx.sampleRate * bufferSeconds, 1337);
    const audioBuffer = ctx.createBuffer(1, samples.length, ctx.sampleRate);
    audioBuffer.copyToChannel(new Float32Array(samples), 0);

    const src = ctx.createBufferSource();
    src.buffer = audioBuffer;
    src.loop = true;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    src.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    srcRef.current = src;
    gainRef.current = gain;
    setPlaying(true);
  };

  const togglePlay = () => {
    if (playing) {
      srcRef.current?.stop();
      srcRef.current = null;
      setPlaying(false);
    } else {
      void startPlayback(noiseColor);
    }
  };

  const selectColor = (c: NoiseColor) => {
    setNoiseColor(c);
    if (playing) void startPlayback(c);
  };

  const wavBlob = (() => {
    const samples = generateNoiseSamples(noiseColor, 44100 * 5, 2026);
    const wav = encodeWavPcm16(samples, 44100, 1);
    return new Blob([wav.slice().buffer], { type: 'audio/wav' });
  })();

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['white', 'pink', 'brown'] as const).map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => selectColor(color)}
              className={`rounded-2xl border p-4 text-left transition-colors ${
                noiseColor === color
                  ? 'border-teal-600 bg-teal-50 dark:bg-teal-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
              }`}
            >
              <div className="font-bold text-slate-900 dark:text-white">{NOISE_INFO[color].title}</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {NOISE_INFO[color].desc}
              </p>
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
          <div>
            <label htmlFor="noise-vol" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ความดังเสียง ({Math.round(volume * 100)}%)
            </label>
            <input
              id="noise-vol"
              type="range"
              min={0.02}
              max={0.9}
              step={0.01}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
              className="w-full accent-teal-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={togglePlay}
              className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white ${
                playing ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {playing ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {playing ? 'หยุดเล่นเสียงต่อเนื่อง' : `เริ่มเปิด ${NOISE_INFO[noiseColor].title}`}
            </button>

            <DownloadButton
              blob={wavBlob}
              filename={`thaitools-${noiseColor}-noise-5s.wav`}
              label="ดาวน์โหลดไฟล์เสียง 5 วินาที (.WAV)"
            />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
