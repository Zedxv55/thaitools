import { useCallback, useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { CopyButton, ErrorBox, ToolLayout } from '../../../components/shared';

interface PasswordOptions {
  length: number;
  upper: boolean;
  lower: boolean;
  digits: boolean;
  symbols: boolean;
  excludeSimilar: boolean;
  count: number;
}

const CHARSETS = {
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  digits: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

const SIMILAR_REGEX = /[O0Il1]/g;

function secureRandomIndex(maxExclusive: number): number {
  const arr = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / maxExclusive) * maxExclusive;
  let rand = 0;
  do {
    crypto.getRandomValues(arr);
    rand = arr[0];
  } while (rand >= limit);
  return rand % maxExclusive;
}

function createPasswords(opts: PasswordOptions): { passwords: string[]; entropyBits: number } {
  const pools: string[] = [];
  if (opts.upper) pools.push(opts.excludeSimilar ? CHARSETS.upper.replace(SIMILAR_REGEX, '') : CHARSETS.upper);
  if (opts.lower) pools.push(opts.excludeSimilar ? CHARSETS.lower.replace(SIMILAR_REGEX, '') : CHARSETS.lower);
  if (opts.digits) pools.push(opts.excludeSimilar ? CHARSETS.digits.replace(SIMILAR_REGEX, '') : CHARSETS.digits);
  if (opts.symbols) pools.push(CHARSETS.symbols);

  if (pools.length === 0) {
    throw new Error('กรุณาเลือกชนิดอักขระอย่างน้อย 1 ประเภท');
  }

  const allChars = pools.join('');
  const entropyBits = Math.round(opts.length * Math.log2(allChars.length));
  const passwords: string[] = [];

  for (let c = 0; c < opts.count; c++) {
    const chars: string[] = [];
    // Ensure at least 1 char from each selected pool when length permits
    for (let p = 0; p < pools.length && chars.length < opts.length; p++) {
      const pool = pools[p];
      chars.push(pool[secureRandomIndex(pool.length)]);
    }
    while (chars.length < opts.length) {
      chars.push(allChars[secureRandomIndex(allChars.length)]);
    }
    // Fisher-Yates shuffle using CSPRNG
    for (let i = chars.length - 1; i > 0; i--) {
      const j = secureRandomIndex(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    passwords.push(chars.join(''));
  }

  return { passwords, entropyBits };
}

export default function PasswordGeneratorTool() {
  const tool = getToolBySlug('password-generator')!;
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    excludeSimilar: false,
    count: 5,
  });
  const [passwords, setPasswords] = useState<string[]>([]);
  const [entropyBits, setEntropyBits] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);

  const regenerate = useCallback(() => {
    try {
      const res = createPasswords(opts);
      setPasswords(res.passwords);
      setEntropyBits(res.entropyBits);
      setError(null);
    } catch (err) {
      setPasswords([]);
      setError(err instanceof Error ? err.message : 'ไม่สามารถสร้างรหัสผ่านได้');
    }
  }, [opts]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const strength =
    entropyBits >= 90
      ? { label: 'แข็งแรงมาก (Very Strong)', barColor: 'bg-emerald-600', width: 'w-full' }
      : entropyBits >= 65
        ? { label: 'แข็งแรง (Strong)', barColor: 'bg-teal-600', width: 'w-3/4' }
        : entropyBits >= 45
          ? { label: 'ปานกลาง (Fair)', barColor: 'bg-amber-500', width: 'w-1/2' }
          : { label: 'อ่อน (Weak)', barColor: 'bg-rose-600', width: 'w-1/4' };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="pw-length" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  ความยาวรหัสผ่าน
                </label>
                <span className="text-sm font-bold font-mono-code tabular-nums text-teal-700 dark:text-teal-400">
                  {opts.length} ตัว
                </span>
              </div>
              <input
                id="pw-length"
                type="range"
                min={6}
                max={64}
                value={opts.length}
                onChange={(e) => setOpts((o) => ({ ...o, length: Number(e.target.value) }))}
                className="w-full accent-teal-600"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="pw-count" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  จำนวนรหัสที่ต้องการสร้างพร้อมกัน
                </label>
                <span className="text-sm font-bold font-mono-code tabular-nums text-slate-800 dark:text-slate-200">
                  {opts.count} รหัส
                </span>
              </div>
              <input
                id="pw-count"
                type="range"
                min={1}
                max={20}
                value={opts.count}
                onChange={(e) => setOpts((o) => ({ ...o, count: Number(e.target.value) }))}
                className="w-full accent-teal-600"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2.5 pt-2">
            {(
              [
                { key: 'upper', label: 'ตัวพิมพ์ใหญ่ (A-Z)' },
                { key: 'lower', label: 'ตัวพิมพ์เล็ก (a-z)' },
                { key: 'digits', label: 'ตัวเลข (0-9)' },
                { key: 'symbols', label: 'อักขระพิเศษ (!@#$...)' },
                { key: 'excludeSimilar', label: 'ตัดอักขระคล้ายกัน (O, 0, I, l, 1)' },
              ] as const
            ).map((item) => (
              <label key={item.key} className="inline-flex items-center gap-2 text-sm text-slate-800 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={opts[item.key]}
                  onChange={(e) => setOpts((o) => ({ ...o, [item.key]: e.target.checked }))}
                  className="rounded accent-teal-600"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <ErrorBox message={error} />

        {passwords.length > 0 && (
          <div className="space-y-4">
            {/* Strength Meter */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs sm:text-sm">
                <span className="font-medium text-slate-700 dark:text-slate-300">
                  ความแข็งแรง: <strong>{strength.label}</strong>
                </span>
                <span className="font-mono-code tabular-nums text-slate-500 dark:text-slate-400">
                  ~{entropyBits} bits entropy
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div className={`h-full transition-all duration-200 ${strength.barColor} ${strength.width}`} />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={regenerate}
                className="inline-flex items-center gap-2 rounded-lg bg-teal-600 hover:bg-teal-700 px-4 py-2 text-sm font-medium text-white transition-colors"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>สุ่มรหัสผ่านชุดใหม่</span>
              </button>

              {passwords.length > 1 && (
                <CopyButton text={passwords.join('\n')} label="คัดลอกทั้งหมด" />
              )}
            </div>

            <ul className="space-y-2">
              {passwords.map((pw, idx) => (
                <li
                  key={`${pw}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 px-4 py-2.5"
                >
                  <code className="font-mono-code text-sm sm:text-base text-slate-900 dark:text-slate-100 break-all">
                    {pw}
                  </code>
                  <CopyButton text={pw} size="sm" />
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
