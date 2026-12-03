import { useEffect, useState } from 'react';
import { Plus, RotateCw, Shuffle, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ToolLayout } from '../../../components/shared';
import { cryptoShuffle } from '../../../utils/educationUtils';

interface Flashcard {
  id: number;
  front: string;
  back: string;
  mastered: boolean;
}

const STORAGE_KEY = 'thaitools_study_flashcards_v1';

const STARTER_DECK: Flashcard[] = [
  { id: 1, front: 'Algorithm (อัลกอริทึม)', back: 'ขั้นตอนวิธีแก้ปัญหาอย่างเป็นลำดับชัดเจน', mastered: false },
  { id: 2, front: 'GDP (Gross Domestic Product)', back: 'ผลิตภัณฑ์มวลรวมในประเทศ มูลค่าสินค้าและบริการขั้นสุดท้ายในระยะเวลาหนึ่ง', mastered: false },
  { id: 3, front: 'Photosynthesis', back: 'กระบวนการสังเคราะห์ด้วยแสงของพืช เปลี่ยนพลังงานแสงเป็นน้ำตาลกลูโคส', mastered: false },
  { id: 4, front: 'Standard Deviation (SD)', back: 'ส่วนเบี่ยงเบนมาตรฐาน วัดการกระจายตัวของข้อมูลรอบค่าเฉลี่ย', mastered: false },
];

export default function StudyFlashcardsTool() {
  const tool = getToolBySlug('study-flashcards')!;
  const [cards, setCards] = useState<Flashcard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Flashcard[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage failure
    }
    return STARTER_DECK;
  });

  const [index, setIndex] = useState<number>(0);
  const [flipped, setFlipped] = useState<boolean>(false);
  const [frontInput, setFrontInput] = useState<string>('');
  const [backInput, setBackInput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
    } catch {
      // ignore storage quota errors
    }
  }, [cards]);

  const safeIndex = cards.length > 0 ? Math.min(index, cards.length - 1) : 0;
  const currentCard = cards[safeIndex];
  const masteredCount = cards.filter((c) => c.mastered).length;

  const addCard = () => {
    setError(null);
    if (!frontInput.trim() || !backInput.trim()) {
      setError('กรุณากรอกทั้งด้านหน้า (คำถาม/คำศัพท์) และด้านหลัง (คำตอบ/ความหมาย)');
      return;
    }
    const next: Flashcard = {
      id: Date.now(),
      front: frontInput.trim(),
      back: backInput.trim(),
      mastered: false,
    };
    setCards((prev) => [...prev, next]);
    setFrontInput('');
    setBackInput('');
  };

  const goCard = (delta: number) => {
    if (cards.length === 0) return;
    setFlipped(false);
    setIndex((safeIndex + delta + cards.length) % cards.length);
  };

  const shuffleDeck = () => {
    setFlipped(false);
    setCards((prev) => cryptoShuffle(prev));
    setIndex(0);
  };

  const toggleMastered = () => {
    if (!currentCard) return;
    setCards((prev) =>
      prev.map((c) => (c.id === currentCard.id ? { ...c, mastered: !c.mastered } : c)),
    );
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
            การ์ดทั้งหมด {cards.length} ใบ · จำแม่นแล้ว {masteredCount}/{cards.length} ใบ (บันทึกในเครื่องอัตโนมัติ)
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={shuffleDeck}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>สลับไพ่</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setCards(STARTER_DECK);
                setIndex(0);
                setFlipped(false);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
            >
              คืนค่าชุดตัวอย่าง
            </button>
          </div>
        </div>

        {currentCard ? (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className={`w-full min-h-[220px] rounded-2xl border-2 p-6 text-center transition-colors flex flex-col items-center justify-center gap-3 ${
                flipped
                  ? 'border-teal-500 bg-teal-50/70 dark:bg-teal-950/30'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-teal-400'
              }`}
            >
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                {flipped ? 'ด้านหลัง (คำตอบ) — คลิกเพื่อพลิกกลับ' : `การ์ด ${safeIndex + 1}/${cards.length} (คำถาม) — คลิกเพื่อดูคำตอบ`}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-relaxed">
                {flipped ? currentCard.back : currentCard.front}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-teal-700 dark:text-teal-400">
                <RotateCw className="h-3.5 w-3.5" />
                <span>แตะเพื่อพลิกการ์ด</span>
              </span>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => goCard(-1)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium"
                >
                  ← ก่อนหน้า
                </button>
                <button
                  type="button"
                  onClick={() => goCard(1)}
                  className="rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-2 text-sm font-medium"
                >
                  ถัดไป →
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={toggleMastered}
                  className={`rounded-lg px-4 py-2 text-sm font-semibold ${
                    currentCard.mastered
                      ? 'bg-emerald-600 text-white'
                      : 'border border-emerald-500 text-emerald-700 dark:text-emerald-400'
                  }`}
                >
                  {currentCard.mastered ? '✓ จำแม่นแล้ว' : 'ทำเครื่องหมายว่าจำได้'}
                </button>
                <button
                  type="button"
                  disabled={cards.length <= 1}
                  aria-label="ลบการ์ดใบนี้"
                  onClick={() => {
                    setCards((prev) => prev.filter((c) => c.id !== currentCard.id));
                    setFlipped(false);
                  }}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-rose-600 disabled:opacity-35"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">เพิ่มแฟลชการ์ดใหม่</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={frontInput}
              onChange={(e) => setFrontInput(e.target.value)}
              placeholder="ด้านหน้า (คำศัพท์ / คำถาม)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={backInput}
              onChange={(e) => setBackInput(e.target.value)}
              placeholder="ด้านหลัง (ความหมาย / คำตอบ)"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            />
          </div>
          <ErrorBox message={error} />
          <button
            type="button"
            onClick={addCard}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 text-sm font-semibold"
          >
            <Plus className="h-4 w-4" />
            <span>เพิ่มการ์ดเข้าชุดทบทวน</span>
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
