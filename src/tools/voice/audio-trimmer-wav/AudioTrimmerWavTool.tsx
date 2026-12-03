import { useEffect, useState } from 'react';
import { Download, Scissors } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { buildWavBlobFromMono, mixChannelsToMono, trimAudioSamples } from '../../../utils/audioTransformUtils';
import { downloadBlob, stripFileExtension } from '../../../utils/fileUtils';

export default function AudioTrimmerWavTool() {
  const tool = getToolBySlug('audio-trimmer-wav')!;
  const [fileName, setFileName] = useState('');
  const [sampleRate, setSampleRate] = useState(44100);
  const [samples, setSamples] = useState<Float32Array | null>(null);
  const [duration, setDuration] = useState(0);
  const [startSec, setStartSec] = useState(0);
  const [endSec, setEndSec] = useState(5);
  const [fadeMs, setFadeMs] = useState(25);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFiles = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    setError('');
    try {
      const buf = await file.arrayBuffer();
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(buf);
      const chans: Float32Array[] = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) {
        chans.push(decoded.getChannelData(c));
      }
      const mono = mixChannelsToMono(chans);
      setSamples(mono);
      setSampleRate(decoded.sampleRate);
      setDuration(Math.round(decoded.duration * 100) / 100);
      setStartSec(0);
      setEndSec(Math.round(decoded.duration * 100) / 100);
      setFileName(file.name);
      void ctx.close();
    } catch {
      setError('ไม่สามารถถอดรหัสไฟล์เสียงนี้ได้ กรุณาลองไฟล์ MP3, WAV หรือ M4A อื่น');
    }
  };

  const handleTrimPreview = () => {
    if (!samples) return;
    const trimmed = trimAudioSamples(samples, sampleRate, startSec, endSec, fadeMs);
    const blob = buildWavBlobFromMono(trimmed, sampleRate);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(blob));
  };

  const handleDownload = () => {
    if (!samples) return;
    const trimmed = trimAudioSamples(samples, sampleRate, startSec, endSec, fadeMs);
    const blob = buildWavBlobFromMono(trimmed, sampleRate);
    downloadBlob(blob, `${stripFileExtension(fileName || 'audio')}-trimmed.wav`);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          title="อัปโหลดไฟล์เสียง (MP3, WAV, M4A, OGG)"
          subtitle="ถอดรหัสและตัดช่วงเวลาเสียงบนเครื่องคุณ 100% ส่งออกเป็นไฟล์ WAV มาตรฐาน PCM 16-bit"
          accept="audio/*"
          onFilesSelected={handleFiles}
        />
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        {samples && (
          <div className="space-y-4">
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono">
              ไฟล์: {fileName} • ความยาวรวม {duration} วินาที • {sampleRate.toLocaleString()} Hz
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="trim-start" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เวลาเริ่มตัด (วินาที)</label>
                <input id="trim-start" type="number" min="0" max={duration} step="0.1" value={startSec} onChange={(e) => setStartSec(Math.max(0, Math.min(endSec, Number(e.target.value))))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
              </div>
              <div>
                <label htmlFor="trim-end" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">เวลาสิ้นสุด (วินาที)</label>
                <input id="trim-end" type="number" min="0.1" max={duration} step="0.1" value={endSec} onChange={(e) => setEndSec(Math.max(startSec, Math.min(duration, Number(e.target.value))))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
              </div>
              <div>
                <label htmlFor="trim-fade" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">Fade In / Out หัว-ท้าย (ms)</label>
                <input id="trim-fade" type="number" min="0" max="1000" step="5" value={fadeMs} onChange={(e) => setFadeMs(Math.max(0, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleTrimPreview} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
                <Scissors className="h-4 w-4" aria-hidden="true" />
                พรีวิวช่วงที่ตัด ({Math.max(0, endSec - startSec).toFixed(2)} วิ)
              </button>
              <button type="button" onClick={handleDownload} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold">
                <Download className="h-4 w-4" aria-hidden="true" />
                ดาวน์โหลดไฟล์ WAV
              </button>
            </div>
            {previewUrl && (
              <ResultBox title="ตัวอย่างเสียงหลังตัด (WAV PCM 16-bit)" copyText={`${fileName} [${startSec}s - ${endSec}s]`}>
                <audio controls src={previewUrl} className="w-full" />
              </ResultBox>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
