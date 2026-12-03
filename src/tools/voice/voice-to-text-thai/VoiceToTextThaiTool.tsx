import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { cleanVoiceTranscript } from '../../../utils/voiceSearch';

interface SpeechRecLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: { resultIndex: number; results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export default function VoiceToTextThaiTool() {
  const tool = getToolBySlug('voice-to-text-thai')!;
  const [lang, setLang] = useState<'th-TH' | 'en-US'>('th-TH');
  const [transcript, setTranscript] = useState('');
  const [interim, setInterim] = useState('');
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  const recRef = useRef<SpeechRecLike | null>(null);

  const SpeechRecognitionCtor =
    typeof window !== 'undefined'
      ? ((window as unknown as { SpeechRecognition?: new () => SpeechRecLike; webkitSpeechRecognition?: new () => SpeechRecLike }).SpeechRecognition ??
         (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecLike }).webkitSpeechRecognition)
      : undefined;

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  const startDictation = () => {
    if (!SpeechRecognitionCtor) {
      setError('เบราว์เซอร์นี้ไม่รองรับ SpeechRecognition (แนะนำ Google Chrome หรือ Microsoft Edge)');
      return;
    }
    setError('');
    const rec = new SpeechRecognitionCtor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    rec.onresult = (ev) => {
      let finalChunk = '';
      let interimChunk = '';
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const txt = ev.results[i][0].transcript;
        if (ev.results[i].isFinal) finalChunk += `${txt} `;
        else interimChunk += txt;
      }
      if (finalChunk) {
        setTranscript((prev) => `${prev}${cleanVoiceTranscript(finalChunk)} `);
      }
      setInterim(interimChunk);
    };
    rec.onerror = () => {
      setError('ไม่สามารถรับเสียงจากไมโครโฟนได้ กรุณาตรวจสอบสิทธิ์ไมโครโฟน');
      setListening(false);
    };
    rec.onend = () => {
      setListening(false);
      setInterim('');
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  const stopDictation = () => {
    recRef.current?.stop();
    setListening(false);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label htmlFor="stt-lang" className="sr-only">ภาษาพูด</label>
            <select
              id="stt-lang"
              disabled={listening}
              value={lang}
              onChange={(e) => setLang(e.target.value as 'th-TH' | 'en-US')}
              className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="th-TH">ภาษาไทย (th-TH)</option>
              <option value="en-US">ภาษาอังกฤษ (en-US)</option>
            </select>
          </div>
          {!listening ? (
            <button type="button" onClick={startDictation} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold">
              <Mic className="h-4 w-4" aria-hidden="true" />
              เริ่มพูดบันทึกข้อความ
            </button>
          ) : (
            <button type="button" onClick={stopDictation} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold">
              <MicOff className="h-4 w-4" aria-hidden="true" />
              หยุดฟัง
            </button>
          )}
          <button
            type="button"
            onClick={() => setTranscript((prev) => cleanVoiceTranscript(prev))}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            ตัดคำเกริ่นอัตโนมัติ
          </button>
        </div>
        {error && <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>}
        <ResultBox title="ข้อความที่ได้จากการพูด (แก้ไขได้ทันที)" copyText={transcript.trim()}>
          <div className="space-y-2">
            <textarea
              aria-label="ผลลัพธ์ข้อความจากการพูด"
              rows={6}
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="กดปุ่มเริ่มพูดบันทึกข้อความแล้วพูดใส่ไมโครโฟน..."
              className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3 text-sm text-slate-900 dark:text-white"
            />
            {interim && (
              <p className="text-xs italic text-teal-700 dark:text-teal-400">กำลังฟัง: {interim}...</p>
            )}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
