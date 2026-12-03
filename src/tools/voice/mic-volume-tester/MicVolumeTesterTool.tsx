import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateDbfsFromSamples } from '../../../utils/audioTransformUtils';

export default function MicVolumeTesterTool() {
  const tool = getToolBySlug('mic-volume-tester')!;
  const [active, setActive] = useState(false);
  const [rmsDbfs, setRmsDbfs] = useState(-100);
  const [peakDbfs, setPeakDbfs] = useState(-100);
  const [maxHoldDbfs, setMaxHoldDbfs] = useState(-100);
  const [deviceLabel, setDeviceLabel] = useState('');
  const [error, setError] = useState('');

  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);

  const stopTest = () => {
    cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    void ctxRef.current?.close();
    streamRef.current = null;
    ctxRef.current = null;
    setActive(false);
  };

  useEffect(() => {
    return () => stopTest();
  }, []);

  const startTest = async () => {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);

      const buf = new Float32Array(analyser.fftSize);
      const trackLabel = stream.getAudioTracks()[0]?.label || 'ไมโครโฟนเริ่มต้น';
      setDeviceLabel(trackLabel);
      streamRef.current = stream;
      ctxRef.current = ctx;
      setMaxHoldDbfs(-100);
      setActive(true);

      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const meter = calculateDbfsFromSamples(buf);
        setRmsDbfs(meter.rmsDbfs);
        setPeakDbfs(meter.peakDbfs);
        setMaxHoldDbfs((prev) => Math.max(prev, meter.peakDbfs));
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setError('ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตสิทธิ์ Microphone ในเบราว์เซอร์');
    }
  };

  const meterPct = Math.max(0, Math.min(100, ((rmsDbfs + 60) / 60) * 100));
  const statusNote =
    !active
      ? 'กดเริ่มทดสอบเพื่อวัดระดับความดังเสียงไมโครโฟน'
      : peakDbfs > -1
        ? 'เสียงดังเกินขีดจำกัด (Clipping) — ควรลด Gain ไมค์ลง'
        : rmsDbfs > -28
          ? 'ระดับเสียงพูดชัดเจนเหมาะสมสำหรับประชุมและพอดแคสต์ (-18 ถึง -6 dBFS)'
          : 'สัญญาณเบา — ลองขยับเข้าใกล้ไมโครโฟนหรือเพิ่ม Input Gain';

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          {!active ? (
            <button type="button" onClick={startTest} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
              <Mic className="h-4 w-4" aria-hidden="true" />
              เริ่มทดสอบไมโครโฟน (dBFS)
            </button>
          ) : (
            <button type="button" onClick={stopTest} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold">
              <MicOff className="h-4 w-4" aria-hidden="true" />
              หยุดทดสอบไมโครโฟน
            </button>
          )}
          {deviceLabel && <span className="text-xs text-slate-500">อุปกรณ์: {deviceLabel}</span>}
        </div>
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        <ResultBox
          title="มาตรวัดความดังไมโครโฟนแบบเรียลไทม์ (dBFS Meter)"
          copyText={`Mic ${deviceLabel}: RMS ${rmsDbfs} dBFS | Peak ${peakDbfs} dBFS | Max Hold ${maxHoldDbfs} dBFS`}
        >
          <div className="space-y-3">
            <div className="w-full h-4 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full transition-all duration-75 ${peakDbfs > -1 ? 'bg-rose-500' : meterPct > 70 ? 'bg-amber-500' : 'bg-teal-600'}`}
                style={{ width: `${meterPct}%` }}
              />
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">RMS เฉลี่ย</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white tabular-nums">{rmsDbfs} dBFS</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">Peak ปัจจุบัน</div>
                <div className="font-mono font-bold text-lg text-teal-700 dark:text-teal-400 tabular-nums">{peakDbfs} dBFS</div>
              </div>
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3">
                <div className="text-xs text-slate-500">Peak สูงสุด</div>
                <div className="font-mono font-bold text-lg text-slate-900 dark:text-white tabular-nums">{maxHoldDbfs} dBFS</div>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">{statusNote}</p>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
