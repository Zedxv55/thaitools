import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { fromRomanNumeral, toRomanNumeral } from '../../../utils/educationUtils';

export default function RomanNumeralsConverterTool() {
  const tool = getToolBySlug('roman-numerals-converter')!;
  const [mode, setMode] = useState<'to-roman' | 'from-roman'>('to-roman');
  const [arabicInput, setArabicInput] = useState<string>('2026');
  const [romanInput, setRomanInput] = useState<string>('MMXXVI');

  let result = '';
  let error: string | null = null;
  try {
    if (mode === 'to-roman') {
      result = toRomanNumeral(Number(arabicInput));
    } else {
      result = String(fromRomanNumeral(romanInput));
    }
  } catch (err) {
    error = err instanceof Error ? err.message : 'ค่าที่กรอกไม่ถูกต้อง';
  }

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setMode('to-roman')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'to-roman'
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 dark:border-slate-700'
            }`}
          >
            เลขอารบิก → เลขโรมัน
          </button>
          <button
            type="button"
            onClick={() => setMode('from-roman')}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              mode === 'from-roman'
                ? 'bg-teal-600 text-white'
                : 'border border-slate-200 dark:border-slate-700'
            }`}
          >
            เลขโรมัน → เลขอารบิก
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
            {mode === 'to-roman'
              ? 'กรอกเลขอารบิก (1 – 3,999)'
              : 'กรอกเลขโรมัน (I, V, X, L, C, D, M)'}
          </label>
          {mode === 'to-roman' ? (
            <input
              type="number"
              min={1}
              max={3999}
              value={arabicInput}
              onChange={(e) => setArabicInput(e.target.value)}
              className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 font-mono text-lg"
            />
          ) : (
            <input
              type="text"
              value={romanInput}
              onChange={(e) => setRomanInput(e.target.value.toUpperCase())}
              placeholder="เช่น MCMXCIV"
              className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2.5 font-mono text-lg uppercase"
            />
          )}
        </div>

        <ErrorBox message={error} />

        {result && !error && (
          <ResultBox title="ผลลัพธ์การแปลง" copyText={result}>
            <div className="text-3xl font-mono font-bold text-teal-700 dark:text-teal-400">
              {result}
            </div>
          </ResultBox>
        )}

        <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 text-center text-xs">
          {[
            ['I', 1],
            ['V', 5],
            ['X', 10],
            ['L', 50],
            ['C', 100],
            ['D', 500],
            ['M', 1000],
          ].map(([sym, val]) => (
            <div
              key={sym}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-2"
            >
              <div className="font-mono font-bold text-slate-900 dark:text-white">{sym}</div>
              <div className="text-slate-500 tabular-nums">{val}</div>
            </div>
          ))}
        </div>
      </div>
    </ToolLayout>
  );
}
