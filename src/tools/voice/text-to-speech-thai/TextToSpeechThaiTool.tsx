import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

interface VoiceOption {
  name: string;
  lang: string;
}

export default function TextToSpeechThaiTool() {
  const tool = getToolBySlug('text-to-speech-thai')!;
  const [text, setText] = useState('สวัสดีครับ ยินดีต้อนรับสู่เว็บไซต์ ThaiTools เครื่องมือออนไลน์ฟรีประมวลผลในเบราว์เซอร์ 100 เปอร์เซ็นต์');
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState('');
  const [rate, setRate] = useState(1.0);
  const [pitch, setPitch] = useState(1.0);
  const [speaking, setSpeaking] = useState(false);

  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!supported) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices().map((v) => ({ name: v.name, lang: v.lang }));
      setVoices(list);
      if (!selectedVoiceName && list.length > 0) {
        const thaiVoice = list.find((v) => v.lang.toLowerCase().startsWith('th'));
        setSelectedVoiceName((thaiVoice ?? list[0]).name);
      }
    };
    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, selectedVoiceName]);

  const handleSpeak = () => {
    if (!supported || !text.trim()) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = window.speechSynthesis.getVoices().find((v) => v.name === selectedVoiceName);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else {
      utter.lang = 'th-TH';
    }
    utter.rate = rate;
    utter.pitch = pitch;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const handleStop = () => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        {!supported && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
            เบราว์เซอร์นี้ไม่รองรับ Web Speech Synthesis API กรุณาเปิดด้วย Chrome, Edge หรือ Safari รุ่นล่าสุด
          </div>
        )}
        <div>
          <label htmlFor="tts-text" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
            ข้อความที่ต้องการให้อ่านออกเสียง (ไทย / อังกฤษ)
          </label>
          <textarea
            id="tts-text"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm text-slate-900 dark:text-white"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="tts-voice" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              เสียงพูดในระบบ ({voices.length} เสียง)
            </label>
            <select
              id="tts-voice"
              value={selectedVoiceName}
              onChange={(e) => setSelectedVoiceName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {voices.length === 0 && <option value="">ค่าเริ่มต้นภาษาไทย (th-TH)</option>}
              {voices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="tts-rate" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ความเร็วในการอ่าน: <span className="font-mono">{rate.toFixed(1)}x</span>
            </label>
            <input id="tts-rate" type="range" min="0.5" max="2.0" step="0.1" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
          <div>
            <label htmlFor="tts-pitch" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
              ระดับเสียงสูง-ต่ำ (Pitch): <span className="font-mono">{pitch.toFixed(1)}</span>
            </label>
            <input id="tts-pitch" type="range" min="0.5" max="1.8" step="0.1" value={pitch} onChange={(e) => setPitch(Number(e.target.value))} className="w-full accent-teal-600" />
          </div>
        </div>
        <ResultBox title="ควบคุมการอ่านออกเสียงข้อความ (Web Speech API)" copyText={text}>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!supported || !text.trim()}
              onClick={handleSpeak}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm disabled:opacity-50"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              {speaking ? 'กำลังอ่านซ้ำใหม่...' : 'อ่านออกเสียง'}
            </button>
            <button
              type="button"
              onClick={handleStop}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-sm font-medium"
            >
              <Square className="h-4 w-4" aria-hidden="true" />
              หยุดอ่าน
            </button>
            <span className="text-xs text-slate-500">จำนวน {text.trim().length} ตัวอักษร</span>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
