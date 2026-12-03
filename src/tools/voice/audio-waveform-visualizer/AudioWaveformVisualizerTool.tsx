import { useEffect, useRef, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { DownloadButton, ErrorBox, FileDropzone, ToolLayout } from '../../../components/shared';
import { extractWaveformPeaks } from '../../../utils/audioStudioUtils';

export default function AudioWaveformVisualizerTool() {
  const tool = getToolBySlug('audio-waveform-visualizer')!;
  const [peaks, setPeaks] = useState<number[]>(() =>
    Array.from({ length: 80 }, (_, i) => 0.25 + 0.65 * Math.abs(Math.sin(i * 0.28))),
  );
  const [barColor, setBarColor] = useState('#0d9488');
  const [bgColor, setBgColor] = useState('#0f172a');
  const [barCount, setBarCount] = useState(80);
  const [durationSec, setDurationSec] = useState<number | null>(null);
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const rawSamplesRef = useRef<Float32Array | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const handleAudioFile = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    setFileName(file.name);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const buf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(buf);
      const ch0 = decoded.getChannelData(0);
      rawSamplesRef.current = ch0;
      setDurationSec(decoded.duration);
      setPeaks(extractWaveformPeaks(ch0, barCount));
      await ctx.close();
    } catch {
      setError('ไม่สามารถถอดรหัสไฟล์เสียงนี้ได้ กรุณาลองไฟล์ MP3, WAV หรือ M4A อื่น');
    }
  };

  useEffect(() => {
    if (rawSamplesRef.current) {
      setPeaks(extractWaveformPeaks(rawSamplesRef.current, barCount));
    }
  }, [barCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 1200;
    const h = 400;
    canvas.width = w;
    canvas.height = h;

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    const padX = 48;
    const usableW = w - padX * 2;
    const step = usableW / Math.max(1, peaks.length);
    const barW = Math.max(2, step * 0.62);
    const midY = h / 2;

    ctx.fillStyle = barColor;
    peaks.forEach((amp, idx) => {
      const barH = Math.max(6, amp * (h * 0.72));
      const x = padX + idx * step;
      const y = midY - barH / 2;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, barW / 2);
      ctx.fill();
    });

    canvas.toBlob((blob) => {
      if (blob) setOutputBlob(blob);
    }, 'image/png');
  }, [peaks, barColor, bgColor]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        {error && <ErrorBox message={error} />}

        <FileDropzone
          accept="audio/*"
          onFilesSelected={(files) => void handleAudioFile(files)}
          title="เลือกไฟล์เสียง (MP3, WAV, M4A, OGG) เพื่อสร้างภาพคลื่นเสียง"
          subtitle="ประมวลผลด้วย Web Audio API บนเบราว์เซอร์ 100% ไม่ส่งไฟล์เสียงออกนอกเครื่อง"
        />

        {fileName && (
          <p className="text-xs text-slate-600 dark:text-slate-300">
            ไฟล์: <span className="font-semibold">{fileName}</span>
            {durationSec !== null ? ` · ความยาว ${durationSec.toFixed(1)} วินาที` : ''}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">
              จำนวนแท่งคลื่นเสียง ({barCount})
            </label>
            <input type="range" min={24} max={160} value={barCount} onChange={(e) => setBarCount(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีแท่งคลื่นเสียง</label>
            <input type="color" value={barColor} onChange={(e) => setBarColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
          </div>
          <div>
            <label className="block text-xs text-slate-600 dark:text-slate-300 mb-1">สีพื้นหลัง</label>
            <input type="color" value={bgColor} onChange={(e) => setBgColor(e.target.value)} className="h-9 w-full rounded border border-slate-300 cursor-pointer" />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
          <canvas ref={canvasRef} className="w-full h-auto rounded-lg" />
        </div>

        {outputBlob && (
          <DownloadButton
            blob={outputBlob}
            filename="thaitools-waveform.png"
            label="ดาวน์โหลดภาพคลื่นเสียงความละเอียดสูง (.PNG)"
          />
        )}
      </div>
    </ToolLayout>
  );
}
