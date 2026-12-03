import { useEffect, useState } from 'react';
import { Download, Sliders } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { buildWavBlobFromMono, mixChannelsToMono, resampleAudioSpeed } from '../../../utils/audioTransformUtils';
import { downloadBlob, stripFileExtension } from '../../../utils/fileUtils';

export default function AudioSpeedPitchWavTool() {
  const tool = getToolBySlug('audio-speed-pitch-wav')!;
  const [fileName, setFileName] = useState('');
  const [sampleRate, setSampleRate] = useState(44100);
  const [samples, setSamples] = useState<Float32Array | null>(null);
  const [speed, setSpeed] = useState(1.25);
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
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
      const chans: Float32Array[] = [];
      for (let c = 0; c < decoded.numberOfChannels; c++) chans.push(decoded.getChannelData(c));
      setSamples(mixChannelsToMono(chans));
      setSampleRate(decoded.sampleRate);
      setFileName(file.name);
      void ctx.close();
    } catch {
      setError('ไม่สามารถถอดรหัสไฟล์เสียงนี้ได้ กรุณาใช้ไฟล์ MP3, WAV หรือ M4A');
    }
  };

  const handleGenerate = (download: boolean) => {
    if (!samples) return;
    const processed = resampleAudioSpeed(samples, speed);
    const blob = buildWavBlobFromMono(processed, sampleRate);
    if (download) {
      downloadBlob(blob, `${stripFileExtension(fileName || 'audio')}-${speed}x.wav`);
    } else {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          title="อัปโหลดไฟล์เสียงเพื่อเร่ง/ลดความเร็วและโทนเสียง"
          subtitle="Resample คลื่นเสียงแบบ Time-Domain ในเบราว์เซอร์ 0.5x ถึง 2.0x ส่งออกเป็น .WAV"
          accept="audio/*"
          onFilesSelected={handleFiles}
        />
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        {samples && (
          <div className="space-y-4">
            <div>
              <label htmlFor="speed-slider" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                ตัวคูณความเร็วและโทนเสียง: <span className="font-mono font-bold text-teal-700 dark:text-teal-400">{speed.toFixed(2)}x</span>
              </label>
              <input id="speed-slider" type="range" min="0.5" max="2.0" step="0.05" value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-full accent-teal-600" />
              <div className="flex flex-wrap gap-2 mt-2">
                {[0.75, 1.0, 1.15, 1.25, 1.5, 2.0].map((v) => (
                  <button key={v} type="button" onClick={() => setSpeed(v)} className="px-2.5 py-1 rounded-lg text-xs font-mono border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {v}x
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => handleGenerate(false)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
                <Sliders className="h-4 w-4" aria-hidden="true" />
                สร้างตัวอย่างเสียง ({speed.toFixed(2)}x)
              </button>
              <button type="button" onClick={() => handleGenerate(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold">
                <Download className="h-4 w-4" aria-hidden="true" />
                ดาวน์โหลด .WAV
              </button>
            </div>
            {previewUrl && (
              <ResultBox title="ผลลัพธ์เสียงหลังปรับความเร็ว" copyText={`${fileName} @ ${speed}x`}>
                <audio controls src={previewUrl} className="w-full" />
              </ResultBox>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
