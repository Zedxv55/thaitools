import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUp,
  Clock,
  LayoutGrid,
  Mic,
  MicOff,
  Moon,
  Pin,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { CATEGORY_TOOL_COUNTS, TOOL_COUNT } from '../../data/stats';
import { getToolBySlug, TOOLS_REGISTRY } from '../../data/toolsRegistry';
import { searchTools } from '../../utils/search';
import { getConsentStatus, getFavoriteSlugs, getRecentSlugs } from '../../utils/storage';
import { cleanVoiceTranscript } from '../../utils/voiceSearch';
import type { ToolMeta } from '../../types/tool';
import { useTheme } from '../layout/ThemeProvider';
import { ToolIcon } from './ToolIcon';

type OrbActionId = 'search' | 'tools' | 'favorites' | 'recents' | 'theme' | 'top' | 'voice';
type ActivePanel = 'none' | 'search' | 'tools' | 'favorites' | 'recents' | 'voice' | 'voice-consent';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

const VOICE_CONSENT_KEY = 'thaitools_voice_consent';

const RADIAL_LAYOUT: Record<OrbActionId, string> = {
  search: '-translate-x-[172px] -translate-y-[8px]',
  tools: '-translate-x-[156px] -translate-y-[76px]',
  favorites: '-translate-x-[112px] -translate-y-[134px]',
  recents: '-translate-x-[48px] -translate-y-[168px]',
  theme: '-translate-x-[106px] -translate-y-[22px]',
  voice: '-translate-x-[76px] -translate-y-[78px]',
  top: '-translate-x-[18px] -translate-y-[106px]',
};

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export default function AssistantOrb() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const [consentVisible, setConsentVisible] = useState<boolean>(() => getConsentStatus() === 'unset');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dragSelecting, setDragSelecting] = useState(false);
  const [hoveredAction, setHoveredAction] = useState<OrbActionId | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanel>('none');

  // Search panel state
  const [quickQuery, setQuickQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Tools submenu state
  const [selectedToolCat, setSelectedToolCat] = useState<string>(CATEGORIES[0]?.id ?? 'image');

  // Favorites & recents refresh whenever panel opens
  const [favorites, setFavorites] = useState<string[]>(() => getFavoriteSlugs());
  const [recents, setRecents] = useState<string[]>(() => getRecentSlugs());

  // Voice search state
  const [voiceListening, setVoiceListening] = useState(false);
  const [voiceRaw, setVoiceRaw] = useState('');
  const [voiceCleaned, setVoiceCleaned] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const voiceTimeoutRef = useRef<number | null>(null);

  // Pointer gesture tracking
  const orbRef = useRef<HTMLButtonElement | null>(null);
  const actionRefs = useRef<Partial<Record<OrbActionId, HTMLButtonElement | null>>>({});
  const holdTimerRef = useRef<number | null>(null);
  const tapTimerRef = useRef<number | null>(null);
  const tapCountRef = useRef(0);
  const isHoldingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const suppressNextClickRef = useRef(false);

  useEffect(() => {
    const onConsentChange = () => {
      setConsentVisible(getConsentStatus() === 'unset');
    };
    window.addEventListener('thaitools:consent-change', onConsentChange);
    return () => window.removeEventListener('thaitools:consent-change', onConsentChange);
  }, []);

  // Close menus on route navigation
  useEffect(() => {
    setMenuOpen(false);
    setActivePanel('none');
    setDragSelecting(false);
    setHoveredAction(null);
  }, [pathname]);

  const stopVoice = useCallback(() => {
    if (voiceTimeoutRef.current !== null) {
      window.clearTimeout(voiceTimeoutRef.current);
      voiceTimeoutRef.current = null;
    }
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }
    setVoiceListening(false);
  }, []);

  useEffect(() => {
    return () => {
      stopVoice();
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    };
  }, [stopVoice]);

  // Escape closes open menus/panels
  useEffect(() => {
    if (!menuOpen && activePanel === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopVoice();
        setMenuOpen(false);
        setActivePanel('none');
        setDragSelecting(false);
        setHoveredAction(null);
        orbRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, activePanel, stopVoice]);

  useEffect(() => {
    if (activePanel === 'search') {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    } else if (activePanel === 'favorites') {
      setFavorites(getFavoriteSlugs());
    } else if (activePanel === 'recents') {
      setRecents(getRecentSlugs());
    }
  }, [activePanel]);

  const scrollToTop = useCallback(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  }, []);

  const startSpeechRecognition = useCallback(() => {
    stopVoice();
    setVoiceRaw('');
    setVoiceCleaned('');
    setVoiceError(null);
    setActivePanel('voice');
    setMenuOpen(false);

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceError(
        'เบราว์เซอร์นี้ไม่รองรับการค้นหาด้วยเสียง (เช่น Firefox หรือสภาพแวดล้อมที่ปิด Speech API) กรุณาใช้ช่องค้นหาด่วนด้านล่างแทน',
      );
      return;
    }

    try {
      const rec = new Ctor();
      rec.lang = 'th-TH';
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;
      let gotSpeech = false;

      voiceTimeoutRef.current = window.setTimeout(() => {
        if (!gotSpeech) {
          stopVoice();
          setVoiceError('ไม่ได้ยินเสียงพูดภายใน 8 วินาที ลองกดเริ่มฟังอีกครั้งหรือพิมพ์ค้นหาด้านล่าง');
        }
      }, 8000);

      rec.onresult = (event) => {
        gotSpeech = true;
        if (voiceTimeoutRef.current !== null) {
          window.clearTimeout(voiceTimeoutRef.current);
          voiceTimeoutRef.current = null;
        }
        let transcript = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const r = event.results[i];
          if (r && r[0]) {
            transcript += r[0].transcript;
            if (r.isFinal) hasFinal = true;
          }
        }
        setVoiceRaw(transcript);
        const cleaned = cleanVoiceTranscript(transcript);
        setVoiceCleaned(cleaned);
        if (hasFinal) {
          setVoiceListening(false);
        }
      };

      rec.onerror = (ev) => {
        if (voiceTimeoutRef.current !== null) {
          window.clearTimeout(voiceTimeoutRef.current);
          voiceTimeoutRef.current = null;
        }
        setVoiceListening(false);
        if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
          setVoiceError('ไม่ได้รับอนุญาตใช้ไมโครโฟน กรุณาอนุญาตสิทธิ์ไมโครโฟนที่แถบที่อยู่ของเบราว์เซอร์');
        } else if (ev.error === 'no-speech') {
          setVoiceError('ไม่พบเสียงพูด ลองพูดให้ใกล้ไมโครโฟนมากขึ้นแล้วกดเริ่มฟังอีกครั้ง');
        } else if (ev.error !== 'aborted') {
          setVoiceError('ไม่สามารถเริ่มการรู้จำเสียงได้ในขณะนี้ กรุณาลองใช้การพิมพ์ค้นหาแทน');
        }
      };

      rec.onend = () => {
        if (voiceTimeoutRef.current !== null) {
          window.clearTimeout(voiceTimeoutRef.current);
          voiceTimeoutRef.current = null;
        }
        setVoiceListening(false);
      };

      recognitionRef.current = rec;
      setVoiceListening(true);
      rec.start();
    } catch {
      setVoiceListening(false);
      setVoiceError('ไม่สามารถเปิดไมโครโฟนบนอุปกรณ์นี้ได้ กรุณาพิมพ์ค้นหาแทน');
    }
  }, [stopVoice]);

  const launchVoiceSearch = useCallback(() => {
    setMenuOpen(false);
    let consented = false;
    try {
      consented = localStorage.getItem(VOICE_CONSENT_KEY) === 'accepted';
    } catch {}
    if (!consented) {
      setActivePanel('voice-consent');
      return;
    }
    startSpeechRecognition();
  }, [startSpeechRecognition]);

  const confirmVoiceConsent = () => {
    try {
      localStorage.setItem(VOICE_CONSENT_KEY, 'accepted');
    } catch {}
    startSpeechRecognition();
  };

  const triggerAction = useCallback(
    (actionId: OrbActionId) => {
      setMenuOpen(false);
      setDragSelecting(false);
      setHoveredAction(null);

      switch (actionId) {
        case 'search':
          setActivePanel('search');
          break;
        case 'tools':
          setActivePanel('tools');
          break;
        case 'favorites':
          setActivePanel('favorites');
          break;
        case 'recents':
          setActivePanel('recents');
          break;
        case 'theme': {
          const orbRect = orbRef.current?.getBoundingClientRect();
          toggleTheme(
            orbRect
              ? { x: orbRect.left + orbRect.width / 2, y: orbRect.top + orbRect.height / 2 }
              : undefined,
          );
          break;
        }
        case 'top':
          scrollToTop();
          break;
        case 'voice':
          launchVoiceSearch();
          break;
      }
    },
    [launchVoiceSearch, scrollToTop, toggleTheme],
  );

  const actions = useMemo(
    () =>
      [
        { id: 'search' as const, label: 'ค้นหาด่วน', icon: Search, color: 'bg-teal-600 text-white' },
        { id: 'tools' as const, label: 'รวมเครื่องมือ', icon: LayoutGrid, color: 'bg-indigo-600 text-white' },
        { id: 'favorites' as const, label: 'รายการโปรด', icon: Pin, color: 'bg-amber-600 text-white' },
        { id: 'recents' as const, label: 'ใช้ล่าสุด', icon: Clock, color: 'bg-cyan-600 text-white' },
        {
          id: 'theme' as const,
          label: resolvedTheme === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด',
          icon: resolvedTheme === 'dark' ? Sun : Moon,
          color: 'bg-slate-800 dark:bg-slate-100 text-white dark:text-slate-900',
        },
        { id: 'voice' as const, label: 'ค้นหาด้วยเสียง', icon: Mic, color: 'bg-purple-600 text-white' },
        { id: 'top' as const, label: 'ขึ้นบนสุด', icon: ArrowUp, color: 'bg-emerald-600 text-white' },
      ] as const,
    [resolvedTheme],
  );

  const findHitAction = (clientX: number, clientY: number): OrbActionId | null => {
    let bestId: OrbActionId | null = null;
    let bestDist = 38;
    for (const action of actions) {
      const el = actionRefs.current[action.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(clientX - cx, clientY - cy);
      if (dist <= bestDist) {
        bestDist = dist;
        bestId = action.id;
      }
    }
    return bestId;
  };

  const handleOrbPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    activePointerIdRef.current = e.pointerId;
    isHoldingRef.current = false;
    suppressNextClickRef.current = false;

    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}

    if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      isHoldingRef.current = true;
      tapCountRef.current = 0;
      if (tapTimerRef.current !== null) {
        window.clearTimeout(tapTimerRef.current);
        tapTimerRef.current = null;
      }
      setActivePanel('none');
      setMenuOpen(true);
      setDragSelecting(true);
    }, 450);
  };

  const handleOrbPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerIdRef.current !== e.pointerId || !isHoldingRef.current) return;
    const hit = findHitAction(e.clientX, e.clientY);
    setHoveredAction(hit);
  };

  const handleOrbPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    activePointerIdRef.current = null;

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {}

    suppressNextClickRef.current = true;

    if (isHoldingRef.current) {
      isHoldingRef.current = false;
      const hit = findHitAction(e.clientX, e.clientY);
      setDragSelecting(false);
      setHoveredAction(null);
      if (hit) {
        triggerAction(hit);
      }
      // If released outside icons, menu stays open as required
      return;
    }

    // Tap / multi-tap handling within 300ms
    tapCountRef.current += 1;
    const count = tapCountRef.current;

    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }

    if (count >= 3) {
      tapCountRef.current = 0;
      tapTimerRef.current = null;
      setMenuOpen(false);
      scrollToTop();
      return;
    }

    tapTimerRef.current = window.setTimeout(() => {
      const finalCount = tapCountRef.current;
      tapCountRef.current = 0;
      tapTimerRef.current = null;

      if (finalCount === 2) {
        launchVoiceSearch();
      } else if (finalCount === 1) {
        setActivePanel('none');
        setMenuOpen((o) => !o);
      }
    }, 300);
  };

  const handleOrbPointerCancel = () => {
    activePointerIdRef.current = null;
    isHoldingRef.current = false;
    setDragSelecting(false);
    setHoveredAction(null);
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  };

  const handleOrbClick = () => {
    // Keyboard activation (Enter / Space) does not emit pointer events with pointerId
    if (suppressNextClickRef.current) {
      suppressNextClickRef.current = false;
      return;
    }
    setActivePanel('none');
    setMenuOpen((o) => !o);
  };

  const quickResults = useMemo(
    () => searchTools(TOOLS_REGISTRY, quickQuery).slice(0, 6),
    [quickQuery],
  );

  const voiceQuery = voiceCleaned || voiceRaw;
  const voiceResults = useMemo(
    () => (voiceQuery.trim() ? searchTools(TOOLS_REGISTRY, voiceQuery).slice(0, 6) : []),
    [voiceQuery],
  );

  const categoryTools = useMemo(
    () => TOOLS_REGISTRY.filter((t) => t.category === selectedToolCat),
    [selectedToolCat],
  );

  const favoriteToolList = useMemo(
    () => favorites.map((s) => getToolBySlug(s)).filter((t): t is ToolMeta => Boolean(t)),
    [favorites],
  );

  const recentToolList = useMemo(
    () => recents.map((s) => getToolBySlug(s)).filter((t): t is ToolMeta => Boolean(t)),
    [recents],
  );

  const submitQuickSearchAll = (q: string) => {
    const trimmed = q.trim();
    setActivePanel('none');
    setMenuOpen(false);
    navigate(trimmed ? `/?q=${encodeURIComponent(trimmed)}` : '/');
  };

  const hoveredLabel = hoveredAction
    ? actions.find((a) => a.id === hoveredAction)?.label
    : null;

  return (
    <div className="print:hidden">
      {/* Backdrop when radial menu or panel is open */}
      {(menuOpen || activePanel !== 'none') && !dragSelecting && (
        <div
          aria-hidden="true"
          onClick={() => {
            stopVoice();
            setMenuOpen(false);
            setActivePanel('none');
          }}
          className="fixed inset-0 z-40 bg-slate-950/20 backdrop-blur-[1px]"
        />
      )}

      {/* Floating Modal Panels */}
      {activePanel !== 'none' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="แผงคำสั่งผู้ช่วย ThaiTools"
          className={`fixed right-3 left-3 sm:left-auto sm:right-5 sm:w-[26rem] z-50 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden ${
            consentVisible
              ? 'bottom-[calc(19.75rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))]'
              : 'bottom-[calc(5.75rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          {activePanel === 'search' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Search className="h-4 w-4 text-teal-600" aria-hidden="true" />
                  <span>ค้นหาเครื่องมือด่วน ({TOOL_COUNT})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="ปิดหน้าต่างค้นหาด่วน"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitQuickSearchAll(quickQuery);
                }}
              >
                <label htmlFor="orb-quick-search" className="sr-only">
                  พิมพ์ชื่อเครื่องมือที่ต้องการค้นหา
                </label>
                <input
                  id="orb-quick-search"
                  ref={searchInputRef}
                  type="search"
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder="พิมพ์คำค้น เช่น บีบอัดภาพ, PDF, VAT, ภาษี..."
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:outline-2 focus:outline-teal-600"
                />
              </form>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {quickResults.length === 0 ? (
                  <p className="py-4 text-center text-xs text-slate-500">ไม่พบเครื่องมือที่ตรงกัน</p>
                ) : (
                  quickResults.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      onClick={() => setActivePanel('none')}
                      className="flex items-center gap-2.5 py-2 px-1.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-teal-600 dark:text-teal-400" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                          {tool.title}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">{tool.titleEn}</p>
                      </div>
                    </Link>
                  ))
                )}
              </div>
              <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] text-slate-500">แสดงสูงสุด 6 รายการ</span>
                <button
                  type="button"
                  onClick={() => submitQuickSearchAll(quickQuery)}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  ดูทั้งหมด →
                </button>
              </div>
            </div>
          )}

          {activePanel === 'tools' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <LayoutGrid className="h-4 w-4 text-indigo-600" aria-hidden="true" />
                  <span>รวมเครื่องมือ ({CATEGORIES.length} หมวด)</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="ปิดเมนูรวมเครื่องมือ"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedToolCat(cat.id)}
                    className={`shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      selectedToolCat === cat.id
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {cat.name} ({CATEGORY_TOOL_COUNTS[cat.id] ?? 0})
                  </button>
                ))}
              </div>
              <div className="max-h-60 overflow-y-auto space-y-1">
                {categoryTools.slice(0, 10).map((tool) => (
                  <Link
                    key={tool.slug}
                    to={`/tools/${tool.slug}`}
                    onClick={() => setActivePanel('none')}
                    className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                  >
                    <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-teal-600" />
                    <span className="truncate">{tool.title}</span>
                  </Link>
                ))}
              </div>
              <div className="pt-1 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Link
                  to={`/category/${selectedToolCat}`}
                  onClick={() => setActivePanel('none')}
                  className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                >
                  เปิดหน้าหมวดนี้ทั้งหมด ({categoryTools.length}) →
                </Link>
              </div>
            </div>
          )}

          {activePanel === 'favorites' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Pin className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  <span>เครื่องมือโปรด ({favoriteToolList.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="ปิดรายการโปรด"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {favoriteToolList.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  ยังไม่มีรายการโปรด กดปุ่มไอคอนปักหมุดบนการ์ดเครื่องมือเพื่อบันทึกไว้ใช้งานเร็ว
                </p>
              ) : (
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {favoriteToolList.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      onClick={() => setActivePanel('none')}
                      className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-amber-600" />
                      <span className="truncate">{tool.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activePanel === 'recents' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="h-4 w-4 text-cyan-600" aria-hidden="true" />
                  <span>ใช้งานล่าสุด ({recentToolList.length})</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="ปิดประวัติการใช้งาน"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {recentToolList.length === 0 ? (
                <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
                  ยังไม่มีประวัติเครื่องมือที่เปิดใช้งาน
                </p>
              ) : (
                <div className="max-h-64 overflow-y-auto space-y-1">
                  {recentToolList.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      onClick={() => setActivePanel('none')}
                      className="flex items-center gap-2.5 rounded-lg p-2 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm text-slate-800 dark:text-slate-200"
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-teal-600" />
                      <span className="truncate">{tool.title}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {activePanel === 'voice-consent' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Mic className="h-4 w-4 text-purple-600" aria-hidden="true" />
                  <span>คำชี้แจงความเป็นส่วนตัว: ค้นหาด้วยเสียง</span>
                </h2>
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  aria-label="ปิดคำชี้แจงการค้นหาด้วยเสียง"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                ฟีเจอร์ค้นหาด้วยเสียงภาษาไทยใช้ Web Speech API ของเบราว์เซอร์คุณ เบราว์เซอร์บางค่ายอาจส่งเสียงพูดไปถอดความเป็นข้อความบนบริการแปลงเสียงของเบราว์เซอร์นั้น ๆ แต่ <strong>ThaiTools ไม่บันทึก ไม่เก็บ และไม่ส่งไฟล์เสียงไปยังเซิร์ฟเวอร์ของเรา</strong>
              </p>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setActivePanel('none')}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  ยกเลิก
                </button>
                <button
                  type="button"
                  onClick={confirmVoiceConsent}
                  className="rounded-lg bg-teal-600 hover:bg-teal-700 px-3.5 py-1.5 text-xs font-medium text-white"
                >
                  รับทราบและเริ่มใช้ไมโครโฟน
                </button>
              </div>
            </div>
          )}

          {activePanel === 'voice' && (
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  {voiceListening ? (
                    <Mic className="h-4 w-4 text-rose-500 animate-pulse" aria-hidden="true" />
                  ) : (
                    <MicOff className="h-4 w-4 text-slate-400" aria-hidden="true" />
                  )}
                  <span>{voiceListening ? 'กำลังฟังเสียงภาษาไทย...' : 'ค้นหาด้วยเสียง (th-TH)'}</span>
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    stopVoice();
                    setActivePanel('none');
                  }}
                  aria-label="ปิดหน้าต่างค้นหาด้วยเสียง"
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {voiceRaw && (
                <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 text-xs space-y-1">
                  <p className="text-slate-500">เสียงที่ถอดความได้:</p>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">"{voiceRaw}"</p>
                  {voiceCleaned && voiceCleaned !== voiceRaw && (
                    <p className="text-[11px] text-teal-700 dark:text-teal-400">
                      คำค้นหาหลัก: "{voiceCleaned}"
                    </p>
                  )}
                </div>
              )}

              {voiceError && (
                <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-800 dark:text-amber-300 space-y-2">
                  <p>{voiceError}</p>
                  <button
                    type="button"
                    onClick={() => setActivePanel('search')}
                    className="font-semibold underline text-teal-700 dark:text-teal-400"
                  >
                    สลับไปพิมพ์ค้นหาด่วน
                  </button>
                </div>
              )}

              {voiceResults.length > 0 && (
                <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {voiceResults.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      onClick={() => {
                        stopVoice();
                        setActivePanel('none');
                      }}
                      className="flex items-center gap-2.5 py-2 px-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <ToolIcon name={tool.icon} className="h-4 w-4 shrink-0 text-teal-600" />
                      <span className="text-xs sm:text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {tool.title}
                      </span>
                    </Link>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={voiceListening ? stopVoice : startSpeechRecognition}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 px-3 py-1.5 text-xs font-medium text-white"
                >
                  <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{voiceListening ? 'หยุดฟัง' : 'เริ่มฟังใหม่'}</span>
                </button>
                {voiceQuery.trim() && (
                  <button
                    type="button"
                    onClick={() => {
                      stopVoice();
                      submitQuickSearchAll(voiceQuery);
                    }}
                    className="text-xs font-semibold text-teal-700 dark:text-teal-400 hover:underline"
                  >
                    ดูผลทั้งหมดในหน้าแรก →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Radial Fan + Orb Container */}
      <div
        className={`fixed right-4 sm:right-5 z-50 transition-all ${
          consentVisible
            ? 'bottom-[calc(15.5rem+env(safe-area-inset-bottom,0px))] sm:bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]'
            : 'bottom-[calc(1.25rem+env(safe-area-inset-bottom,0px))]'
        }`}
      >
        {/* Drag-to-select floating hint label */}
        {dragSelecting && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute -top-56 right-0 whitespace-nowrap rounded-lg bg-slate-900 text-white px-3 py-1.5 text-xs font-medium shadow-lg"
          >
            {hoveredLabel ? `ปล่อยเพื่อเลือก: ${hoveredLabel}` : 'ลากนิ้วไปที่ไอคอนเพื่อเลือกคำสั่ง'}
          </div>
        )}

        {/* 7 Radial Fan Action Buttons */}
        {menuOpen && (
          <div role="menu" aria-label="เมนูด่วนผู้ช่วย ThaiTools" className="relative">
            {actions.map((action) => {
              const Icon = action.icon;
              const isHighlighted = hoveredAction === action.id;
              return (
                <button
                  key={action.id}
                  ref={(el) => {
                    actionRefs.current[action.id] = el;
                  }}
                  type="button"
                  role="menuitem"
                  data-orb-action={action.id}
                  aria-label={action.label}
                  title={action.label}
                  onClick={() => triggerAction(action.id)}
                  className={`group absolute bottom-1.5 right-1.5 flex h-11 w-11 items-center justify-center rounded-full shadow-lg border border-white/30 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-teal-400 ${
                    RADIAL_LAYOUT[action.id]
                  } ${action.color} ${isHighlighted ? 'scale-125 ring-4 ring-white/80' : 'hover:scale-110'}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="pointer-events-none absolute -top-7 right-0 hidden group-hover:block rounded bg-slate-900/95 px-2 py-0.5 text-[10px] font-medium text-white whitespace-nowrap shadow">
                    {action.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Main 56px Assistant Orb Trigger */}
        <button
          ref={orbRef}
          type="button"
          data-testid="assistant-orb"
          onPointerDown={handleOrbPointerDown}
          onPointerMove={handleOrbPointerMove}
          onPointerUp={handleOrbPointerUp}
          onPointerCancel={handleOrbPointerCancel}
          onContextMenu={(e) => e.preventDefault()}
          onClick={handleOrbClick}
          aria-label="ผู้ช่วยค้นหาเครื่องมือด่วน (แตะเปิดเมนู / แตะ 2 ครั้งพูดค้นหา / แตะ 3 ครั้งขึ้นบนสุด)"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
          title="ผู้ช่วยด่วน ThaiTools (แตะ 1 ครั้ง: เมนู · กดค้างแล้วลาก: เลือกด่วน · 2 ครั้ง: เสียง · 3 ครั้ง: บนสุด)"
          className={`relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 via-purple-600 to-amber-500 text-white shadow-xl border-2 border-white/40 dark:border-slate-900/60 select-none touch-none transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-500 ${
            menuOpen ? 'rotate-45' : 'orb-breathe'
          }`}
        >
          {menuOpen ? (
            <X className="h-6 w-6 transition-transform" aria-hidden="true" />
          ) : (
            <Sparkles className="h-6 w-6 transition-transform" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
