import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { autoDetectPitchHz, frequencyToMusicalNote, PitchDetectionResult } from '../../../utils/bonusToolsUtils';

const REFERENCE_NOTES = [
  { label: 'E2 (สาย 6 กีตาร์)', hz: 82.41 },
  { label: 'A2 (สาย 5 กีตาร์)', hz: 110.0 },
  { label: 'D3 (สาย 4 กีตาร์)', hz: 146.83 },
  { label: 'G3 (สาย 3 กีตาร์)', hz: 196.0 },
  { label: 'B3 (สาย 2 กีตาร์)', hz: 246.94 },
  { label: 'E4 (สาย 1 กีตาร์)', hz: 329.63 },
  { label: 'A4 (มาตรฐาน 440 Hz)', hz: 440.0 },
];

export default function SoundNoteFreqTunerTool() {
  const tool = getToolBySlug('sound-note-freq-tuner')!;
  const [a4Ref, setA4Ref] = useState(440);
  const [listening, setListening] = useState(false);
  const [detected, setDetected] = useState<PitchDetectionResult | null>(null);
  const [error, setError] = useState('');

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  const stopMic = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== 'closed') {
      void ctxRef.current.close();
    }
    ctxRef.current = null;
    setListening(false);
  };

  useEffect(() => () => stopMic(), []);

  const startMic = async () => {
    try {
      setError('');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      streamRef.current = stream;
      ctxRef.current = audioCtx;
      setListening(true);

      const buf = new Float32Array(analyser.fftSize);
      const loop = () => {
        analyser.getFloatTimeDomainData(buf);
        const hz = autoDetectPitchHz(buf, audioCtx.sampleRate);
        if (hz) {
          setDetected(frequencyToMusicalNote(hz, a4Ref));
        }
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setError('ไม่สามารถเปิดไมโครโฟนได้ กรุณาอนุญาตสิทธิ์เข้าถึงไมโครโฟนในเบราว์เซอร์');
      stopMic();
    }
  };

  const playReferenceTone = (hz: number) => {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = hz * (a4Ref / 440);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 1.45);
    setTimeout(() => void ctx.close(), 1600);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <label htmlFor="tuner-a4" className="block text-sm font-medium mb-1">ความถี่อ้างอิง A4 (Hz)</label>
              <input
                id="tuner-a4"
                type="number"
                min={420}
                max={460}
                value={a4Ref}
                onChange={(e) => setA4Ref(Math.max(420, Math.min(460, Number(e.target.value) || 440)))}
                className="w-32 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="button"
              onClick={listening ? stopMic : startMic}
              className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-colors ${
                listening ? 'bg-rose-600 hover:bg-rose-700' : 'bg-teal-600 hover:bg-teal-700'
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" aria-hidden="true" /> : <Mic className="h-4 w-4" aria-hidden="true" />}
              {listening ? 'หยุดฟังไมโครโฟน' : 'เริ่มตั้งสายผ่านไมโครโฟน'}
            </button>
          </div>
          <ErrorBox message={error} />

          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
              กดเพื่อฟังเสียงอ้างอิงเทียบหู (กีตาร์มาตรฐาน & A4)
            </p>
            <div className="flex flex-wrap gap-2">
              {REFERENCE_NOTES.map((n) => (
                <button
                  key={n.label}
                  type="button"
                  onClick={() => playReferenceTone(n.hz)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Volume2 className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <ResultBox
          title="ตัววัดโน้ตและความเพี้ยน (Chromatic Tuner)"
          copyText={detected ? `${detected.noteName}${detected.octave} (${detected.hz} Hz, ${detected.centsOff >= 0 ? '+' : ''}${detected.centsOff} cents)` : 'รอสัญญาณเสียง'}
        >
          {detected ? (
            <div className="text-center py-4 space-y-2">
              <p className="text-5xl font-extrabold text-teal-700 dark:text-teal-400">
                {detected.noteName}
                <span className="text-2xl align-top">{detected.octave}</span>
              </p>
              <p className="text-sm font-mono-code text-slate-600 dark:text-slate-400">
                {detected.hz} Hz · ความเพี้ยน {detected.centsOff > 0 ? `+${detected.centsOff}` : detected.centsOff} cents
              </p>
              <p
                className={`text-sm font-semibold ${
                  Math.abs(detected.centsOff) <= 5
                    ? 'text-emerald-600'
                    : detected.centsOff > 0
                      ? 'text-amber-600'
                      : 'text-sky-600'
                }`}
              >
                {Math.abs(detected.centsOff) <= 5
                  ? 'ตรงโน้ตพอดี (In Tune)'
                  : detected.centsOff > 0
                    ? 'เสียงสูงเกินไปเล็กน้อย (ผ่อนสายลง)'
                    : 'เสียงต่ำเกินไปเล็กน้อย (ขันสายขึ้น)'}
              </p>
            </div>
          ) : (
            <p className="text-sm text-slate-500 text-center py-6">
              กด "เริ่มตั้งสายผ่านไมโครโฟน" แล้วดีดสายกีตาร์หรือเปล่งเสียงค้างไว้ หรือกดปุ่มโน้ตด้านบนเพื่อฟังเสียงอ้างอิง
            </p>
          )}
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
