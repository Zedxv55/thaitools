import { useEffect, useState } from 'react';
import { Combine, Download, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { FileDropzone, ResultBox, ToolLayout } from '../../../components/shared';
import { buildWavBlobFromMono, concatAudioClips, mixChannelsToMono, resampleSampleRate } from '../../../utils/audioTransformUtils';
import { downloadBlob } from '../../../utils/fileUtils';

interface AudioTrackItem {
  id: string;
  name: string;
  durationSec: number;
  samples: Float32Array;
}

export default function AudioMergerWavTool() {
  const tool = getToolBySlug('audio-merger-wav')!;
  const [tracks, setTracks] = useState<AudioTrackItem[]>([]);
  const [gapSec, setGapSec] = useState(0.5);
  const [previewUrl, setPreviewUrl] = useState('');
  const [error, setError] = useState('');
  const TARGET_RATE = 44100;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFiles = async (files: File[]) => {
    setError('');
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const loaded: AudioTrackItem[] = [];
      for (const file of files) {
        const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
        const chans: Float32Array[] = [];
        for (let c = 0; c < decoded.numberOfChannels; c++) chans.push(decoded.getChannelData(c));
        const mono = mixChannelsToMono(chans);
        const normalizedRate = resampleSampleRate(mono, decoded.sampleRate, TARGET_RATE);
        loaded.push({
          id: `${file.name}-${Date.now()}-${Math.random()}`,
          name: file.name,
          durationSec: Math.round(decoded.duration * 100) / 100,
          samples: normalizedRate,
        });
      }
      void ctx.close();
      setTracks((prev) => [...prev, ...loaded]);
    } catch {
      setError('อ่านไฟล์เสียงบางไฟล์ไม่สำเร็จ กรุณาตรวจสอบว่าเป็นไฟล์เสียงมาตรฐาน MP3/WAV/M4A');
    }
  };

  const handleMerge = (download: boolean) => {
    if (tracks.length === 0) return;
    const merged = concatAudioClips(
      tracks.map((t) => t.samples),
      TARGET_RATE,
      gapSec,
    );
    const blob = buildWavBlobFromMono(merged, TARGET_RATE);
    if (download) {
      downloadBlob(blob, 'merged-audio-thaitools.wav');
    } else {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(URL.createObjectURL(blob));
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <FileDropzone
          title="อัปโหลดไฟล์เสียงหลายไฟล์เพื่อต่อเรียงต่อกัน"
          subtitle="เลือกได้หลายไฟล์พร้อมกัน รองรับ MP3, WAV, M4A, OGG — ต่อไฟล์เป็น WAV 44.1kHz ในเครื่อง 100%"
          accept="audio/*"
          multiple
          onFilesSelected={handleFiles}
        />
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        {tracks.length > 0 && (
          <div className="space-y-4">
            <div className="space-y-2">
              {tracks.map((t, idx) => (
                <div key={t.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm">
                  <span className="font-medium text-slate-900 dark:text-white truncate">
                    {idx + 1}. {t.name} <span className="text-xs font-mono text-slate-500">({t.durationSec}s)</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`ลบไฟล์ ${t.name}`}
                    onClick={() => setTracks((prev) => prev.filter((item) => item.id !== t.id))}
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
            <div className="max-w-xs">
              <label htmlFor="merge-gap" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                ช่วงความเงียบคั่นระหว่างไฟล์ (วินาที)
              </label>
              <input id="merge-gap" type="number" min="0" max="10" step="0.25" value={gapSec} onChange={(e) => setGapSec(Math.max(0, Number(e.target.value)))} className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white" />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => handleMerge(false)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
                <Combine className="h-4 w-4" aria-hidden="true" />
                รวมไฟล์และพรีวิว ({tracks.length} คลิป)
              </button>
              <button type="button" onClick={() => handleMerge(true)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm font-semibold">
                <Download className="h-4 w-4" aria-hidden="true" />
                ดาวน์โหลด WAV รวม
              </button>
            </div>
            {previewUrl && (
              <ResultBox title="ไฟล์เสียงที่รวมเรียบร้อย" copyText={`รวม ${tracks.length} ไฟล์ (เว้นช่วง ${gapSec}s)`}>
                <audio controls src={previewUrl} className="w-full" />
              </ResultBox>
            )}
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
