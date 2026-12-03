import { useEffect, useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { calculateTypingStats } from '../../../utils/bonusToolsUtils';

const PASSAGES = [
  {
    id: 'th-1',
    label: 'ภาษาไทย (เทคโนโลยีและการทำงาน)',
    text: 'การพัฒนาเว็บแอปพลิเคชันที่ทำงานบนเบราว์เซอร์ช่วยให้ผู้ใช้งานประมวลผลเอกสารได้อย่างรวดเร็วและปลอดภัยโดยไม่ต้องอัปโหลดไฟล์ส่วนตัวขึ้นเซิร์ฟเวอร์',
  },
  {
    id: 'th-2',
    label: 'ภาษาไทย (เศรษฐกิจและการเงิน)',
    text: 'การวางแผนออมเงินและจัดทำบัญชีรายรับรายจ่ายอย่างสม่ำเสมอช่วยสร้างความมั่นคงทางการเงินและลดความเสี่ยงจากภาระหนี้สินในระยะยาว',
  },
  {
    id: 'en-1',
    label: 'English (Speed & Accuracy)',
    text: 'Consistent practice improves typing speed and accuracy while reducing hand fatigue during long software engineering or writing sessions.',
  },
];

export default function TypingSpeedTestThaiTool() {
  const tool = getToolBySlug('typing-speed-test-thai')!;
  const [passageId, setPassageId] = useState(PASSAGES[0].id);
  const [typed, setTyped] = useState('');
  const [startMs, setStartMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(Date.now());

  const passage = useMemo(() => PASSAGES.find((p) => p.id === passageId) ?? PASSAGES[0], [passageId]);

  useEffect(() => {
    if (!startMs || typed.length >= passage.text.length) return;
    const id = setInterval(() => setNowMs(Date.now()), 200);
    return () => clearInterval(id);
  }, [startMs, typed.length, passage.text.length]);

  const elapsedMs = startMs ? Math.max(100, nowMs - startMs) : 0;
  const stats = useMemo(
    () => calculateTypingStats(passage.text, typed, elapsedMs),
    [passage.text, typed, elapsedMs],
  );

  const reset = (nextId = passageId) => {
    setPassageId(nextId);
    setTyped('');
    setStartMs(null);
    setNowMs(Date.now());
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {PASSAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => reset(p.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium border ${
                    passageId === p.id
                      ? 'border-teal-600 bg-teal-600 text-white'
                      : 'border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => reset()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              เริ่มใหม่
            </button>
          </div>

          <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-800 leading-relaxed text-base select-none">
            {Array.from(passage.text).map((ch, idx) => {
              const typedCh = typed[idx];
              const cls =
                typedCh === undefined
                  ? 'text-slate-500 dark:text-slate-400'
                  : typedCh === ch
                    ? 'text-emerald-700 dark:text-emerald-400 font-semibold'
                    : 'bg-rose-200 dark:bg-rose-900/70 text-rose-900 dark:text-rose-100 underline';
              return (
                <span key={idx} className={cls}>
                  {ch}
                </span>
              );
            })}
          </div>

          <div>
            <label htmlFor="typing-input" className="block text-sm font-medium mb-1">
              พิมพ์ข้อความด้านบนลงในช่องนี้ (ระบบจับเวลาตั้งแต่แป้นแรก)
            </label>
            <textarea
              id="typing-input"
              rows={3}
              value={typed}
              onChange={(e) => {
                const v = e.target.value;
                if (!startMs && v.length > 0) {
                  const t = Date.now();
                  setStartMs(t);
                  setNowMs(t);
                } else {
                  setNowMs(Date.now());
                }
                setTyped(v);
              }}
              placeholder="เริ่มพิมพ์ที่นี่ทันที..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-base"
            />
          </div>
        </div>

        <ResultBox
          title="ผลการทดสอบความเร็วการพิมพ์"
          copyText={`WPM: ${stats.wpm} | CPM: ${stats.cpm} | ความแม่นยำ: ${stats.accuracyPercent}% | ถูกต้อง ${stats.correctChars}/${passage.text.length} ตัวอักษร`}
        >
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div className="rounded-lg bg-teal-50 dark:bg-teal-950/50 p-3 border border-teal-200 dark:border-teal-800">
              <p className="text-xs text-teal-700 dark:text-teal-300">ความเร็ว (WPM)</p>
              <p className="text-2xl font-bold text-teal-800 dark:text-teal-200">{stats.wpm}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ตัวอักษร/นาที (CPM)</p>
              <p className="text-2xl font-bold">{stats.cpm}</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ความแม่นยำ</p>
              <p className="text-2xl font-bold">{stats.accuracyPercent}%</p>
            </div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-950 p-3 border border-slate-200 dark:border-slate-800">
              <p className="text-xs text-slate-500">ความคืบหน้า</p>
              <p className="text-lg font-bold">
                {stats.typedChars} / {passage.text.length} ตัว
              </p>
            </div>
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
