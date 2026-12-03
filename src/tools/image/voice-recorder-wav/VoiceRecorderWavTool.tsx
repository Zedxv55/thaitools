import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, ToolLayout } from '../../../components/shared';
import { formatBytes } from '../../../utils/fileUtils';
import { encodeWavPcm16 } from '../../../utils/mediaUtils';

export default function VoiceRecorderWavTool() {
  const tool = getToolBySlug('voice-recorder-wav')!;
  const [status, setStatus] = useState<'idle' | 'recording' | 'recorded'>('idle');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [level, setLevel] = useState<number>(0);
  const [wavBlob, setWavBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [sampleRate, setSampleRate] = useState<number>(44100);
  const [error, setError] = useState<string | null>(null);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const chunksRef = useRef<Float32Array[]>([]);
  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  const cleanupRecordingNodes = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current.onaudioprocess = null;
      processorRef.current = null;
    }
    if (audioCtxRef.current) {
      void audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupRecordingNodes();
      if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startRecording = async () => {
    setError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError('เบราว์เซอร์หรือสภาพแวดล้อมปัจจุบันไม่รองรับการอัดเสียงผ่านไมโครโฟน');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const processor = ctx.createScriptProcessor(4096, 1, 1);

      chunksRef.current = [];
      setSampleRate(ctx.sampleRate);

      processor.onaudioprocess = (event) => {
        const input = event.inputBuffer.getChannelData(0);
        chunksRef.current.push(new Float32Array(input));
        let sumSq = 0;
        for (let i = 0; i < input.length; i++) {
          sumSq += input[i] * input[i];
        }
        const rms = Math.sqrt(sumSq / input.length);
        setLevel(Math.min(100, Math.round(rms * 280)));
      };

      source.connect(processor);
      processor.connect(ctx.destination);

      streamRef.current = stream;
      audioCtxRef.current = ctx;
      processorRef.current = processor;

      startTimeRef.current = Date.now();
      setElapsedSec(0);
      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startTimeRef.current) / 1000));
      }, 250);

      setStatus('recording');
    } catch {
      cleanupRecordingNodes();
      setError('ไม่สามารถเข้าถึงไมโครโฟนได้ กรุณาอนุญาตสิทธิ์ไมโครโฟนในเบราว์เซอร์แล้วลองใหม่');
    }
  };

  const stopRecording = () => {
    const rate = audioCtxRef.current?.sampleRate || sampleRate;
    cleanupRecordingNodes();
    setLevel(0);

    const totalLen = chunksRef.current.reduce((acc, c) => acc + c.length, 0);
    if (totalLen === 0) {
      setStatus('idle');
      setError('ไม่พบข้อมูลเสียงที่บันทึกได้');
      return;
    }

    const merged = new Float32Array(totalLen);
    let offset = 0;
    for (const chunk of chunksRef.current) {
      merged.set(chunk, offset);
      offset += chunk.length;
    }

    const wavBytes = encodeWavPcm16(merged, rate, 1);
    const blob = new Blob([new Uint8Array(wavBytes)], { type: 'audio/wav' });
    const url = URL.createObjectURL(blob);

    setWavBlob(blob);
    setAudioUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setStatus('recorded');
  };

  const resetRecording = () => {
    cleanupRecordingNodes();
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setWavBlob(null);
    setElapsedSec(0);
    setLevel(0);
    setStatus('idle');
  };

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-6 text-center space-y-5">
          <div className="text-4xl font-mono font-bold text-slate-900 dark:text-white tabular-nums">
            {formatDuration(elapsedSec)}
          </div>

          <div className="mx-auto max-w-md space-y-1.5">
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div
                className="h-full bg-teal-600 transition-all duration-100"
                style={{ width: `${level}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {status === 'recording'
                ? `กำลังบันทึกเสียงในเครื่อง (${sampleRate.toLocaleString('th-TH')} Hz PCM)`
                : 'บันทึกเสียงผ่านไมโครโฟนลงไฟล์ .WAV โดยตรง ไม่ส่งไฟล์ออกนอกเครื่อง'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            {status !== 'recording' ? (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                <Mic className="h-4 w-4" aria-hidden="true" />
                <span>{status === 'recorded' ? 'อัดเสียงใหม่' : 'เริ่มอัดเสียง'}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 text-sm font-semibold transition-colors"
              >
                <Square className="h-4 w-4" aria-hidden="true" />
                <span>หยุดอัดเสียง</span>
              </button>
            )}

            {status === 'recorded' && (
              <button
                type="button"
                onClick={resetRecording}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm font-medium text-slate-700 dark:text-slate-200"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>ล้างไฟล์</span>
              </button>
            )}
          </div>
        </div>

        <ErrorBox message={error} />

        {audioUrl && wavBlob && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  ไฟล์เสียงที่บันทึกไว้ (WAV 16-bit)
                </h3>
                <p className="text-xs text-slate-500">
                  ขนาดไฟล์ {formatBytes(wavBlob.size)} · อัตราสุ่ม {sampleRate.toLocaleString('th-TH')} Hz
                </p>
              </div>
              <DownloadButton
                blob={wavBlob}
                filename={`voice-recording-${Date.now()}.wav`}
                label="ดาวน์โหลดไฟล์ .WAV"
              />
            </div>
            <audio controls src={audioUrl} className="w-full" />
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
