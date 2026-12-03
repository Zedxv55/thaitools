import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { cryptoRandomInt } from '../../../utils/educationUtils';

export default function DiceCoinRollerTool() {
  const tool = getToolBySlug('dice-coin-roller')!;
  const [diceCount, setDiceCount] = useState<number>(2);
  const [diceSides, setDiceSides] = useState<number>(6);
  const [diceResults, setDiceResults] = useState<number[]>([3, 5]);
  const [coinResult, setCoinResult] = useState<'หัว (Heads)' | 'ก้อย (Tails)'>('หัว (Heads)');
  const [coinFlips, setCoinFlips] = useState<{ heads: number; tails: number }>({ heads: 1, tails: 0 });

  const rollDice = () => {
    const count = Math.min(12, Math.max(1, diceCount));
    const rolls = Array.from({ length: count }, () => cryptoRandomInt(1, diceSides));
    setDiceResults(rolls);
  };

  const flipCoin = () => {
    const isHeads = cryptoRandomInt(0, 1) === 0;
    const label = isHeads ? 'หัว (Heads)' : 'ก้อย (Tails)';
    setCoinResult(label);
    setCoinFlips((prev) => ({
      heads: prev.heads + (isHeads ? 1 : 0),
      tails: prev.tails + (isHeads ? 0 : 1),
    }));
  };

  const sum = diceResults.reduce((a, b) => a + b, 0);

  return (
    <ToolLayout tool={tool}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5 space-y-5">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">ทอยลูกเต๋า (Dice Roller)</h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                จำนวนลูก (1–12)
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={diceCount}
                onChange={(e) => setDiceCount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                ชนิดลูกเต๋า
              </label>
              <select
                value={diceSides}
                onChange={(e) => setDiceSides(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                {[4, 6, 8, 10, 12, 20, 100].map((s) => (
                  <option key={s} value={s}>
                    d{s} ({s} หน้า)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={rollDice}
            className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white py-2.5 text-sm font-semibold"
          >
            ทอยลูกเต๋า ({diceCount} × d{diceSides})
          </button>

          <ResultBox title={`แต้มรวม: ${sum}`} copyText={`ผลทอย d${diceSides}: [${diceResults.join(', ')}] รวม ${sum}`}>
            <div className="flex flex-wrap gap-2.5">
              {diceResults.map((val, i) => (
                <div
                  key={i}
                  className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-teal-500 bg-white dark:bg-slate-900 font-mono text-lg font-bold text-slate-900 dark:text-white shadow-sm"
                >
                  {val}
                </div>
              ))}
            </div>
          </ResultBox>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4 text-center">
            <h3 className="text-base font-bold text-slate-900 dark:text-white text-left">
              โยนเหรียญเสี่ยงทาย (หัว / ก้อย)
            </h3>

            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-full border-4 border-amber-400 bg-amber-100 dark:bg-amber-950/50 text-xl font-bold text-amber-800 dark:text-amber-300 shadow-inner">
              {coinResult.startsWith('หัว') ? 'หัว' : 'ก้อย'}
            </div>

            <div className="text-lg font-bold text-slate-900 dark:text-white">{coinResult}</div>
            <p className="text-xs text-slate-500 tabular-nums">
              สถิติรอบนี้: หัว {coinFlips.heads} ครั้ง · ก้อย {coinFlips.tails} ครั้ง
            </p>
          </div>

          <button
            type="button"
            onClick={flipCoin}
            className="w-full rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 py-2.5 text-sm font-semibold"
          >
            โยนเหรียญเสี่ยงทาย
          </button>
        </div>
      </div>
    </ToolLayout>
  );
}
