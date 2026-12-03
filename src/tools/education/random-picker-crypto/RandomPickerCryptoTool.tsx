import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { cryptoRandomInt, cryptoShuffle } from '../../../utils/educationUtils';

export default function RandomPickerCryptoTool() {
  const tool = getToolBySlug('random-picker-crypto')!;
  const [mode, setMode] = useState<'pick' | 'groups' | 'number'>('pick');
  const [listText, setListText] = useState<string>('กิตติ\nสมหญิง\nนภัส\nปวีณ์\nธนากร\nศิริพร\nพิมพ์ชนก\nอารยา');
  const [pickCount, setPickCount] = useState<number>(1);
  const [groupCount, setGroupCount] = useState<number>(2);
  const [minNum, setMinNum] = useState<number>(1);
  const [maxNum, setMaxNum] = useState<number>(100);

  const [pickedResult, setPickedResult] = useState<string[]>([]);
  const [groupsResult, setGroupsResult] = useState<string[][]>([]);
  const [numberResult, setNumberResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const items = listText
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleDraw = () => {
    setError(null);
    if (mode === 'number') {
      try {
        setNumberResult(cryptoRandomInt(minNum, maxNum));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'ช่วงตัวเลขไม่ถูกต้อง');
      }
      return;
    }

    if (items.length === 0) {
      setError('กรุณากรอกรายชื่ออย่างน้อย 1 รายการ (บรรทัดละ 1 ชื่อ)');
      return;
    }

    if (mode === 'pick') {
      const count = Math.min(items.length, Math.max(1, Math.trunc(pickCount)));
      const shuffled = cryptoShuffle(items);
      setPickedResult(shuffled.slice(0, count));
    } else {
      const g = Math.min(items.length, Math.max(2, Math.trunc(groupCount)));
      const shuffled = cryptoShuffle(items);
      const buckets: string[][] = Array.from({ length: g }, () => []);
      shuffled.forEach((name, idx) => {
        buckets[idx % g].push(name);
      });
      setGroupsResult(buckets);
    }
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'pick', label: 'สุ่มผู้โชคดีจากรายชื่อ' },
            { id: 'groups', label: 'สุ่มแบ่งกลุ่ม / แบ่งทีม' },
            { id: 'number', label: 'สุ่มตัวเลขระหว่างช่วง' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id as 'pick' | 'groups' | 'number');
                setError(null);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-medium ${
                mode === tab.id
                  ? 'bg-teal-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {mode !== 'number' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-slate-900 dark:text-white mb-2">
                รายชื่อผู้เข้าร่วม ({items.length} คน — บรรทัดละ 1 รายการ)
              </label>
              <textarea
                rows={7}
                value={listText}
                onChange={(e) => setListText(e.target.value)}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-end gap-4">
              {mode === 'pick' ? (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    จำนวนผู้โชคดีที่สุ่ม
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={Math.max(1, items.length)}
                    value={pickCount}
                    onChange={(e) => setPickCount(Number(e.target.value))}
                    className="w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    จำนวนกลุ่มที่ต้องการ
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={Math.max(2, items.length)}
                    value={groupCount}
                    onChange={(e) => setGroupCount(Number(e.target.value))}
                    className="w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={handleDraw}
                className="rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 text-sm font-semibold"
              >
                {mode === 'pick' ? 'สุ่มจับฉลากทันที (Crypto RNG)' : 'สุ่มจัดกลุ่มทันที'}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                ต่ำสุด (Min)
              </label>
              <input
                type="number"
                value={minNum}
                onChange={(e) => setMinNum(Number(e.target.value))}
                className="w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                สูงสุด (Max)
              </label>
              <input
                type="number"
                value={maxNum}
                onChange={(e) => setMaxNum(Number(e.target.value))}
                className="w-36 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <button
              type="button"
              onClick={handleDraw}
              className="rounded-lg bg-teal-600 hover:bg-teal-700 text-white px-6 py-2 text-sm font-semibold"
            >
              สุ่มตัวเลข
            </button>
          </div>
        )}

        <ErrorBox message={error} />

        {mode === 'pick' && pickedResult.length > 0 && (
          <ResultBox title="ผลลัพธ์ผู้โชคดี" copyText={pickedResult.join('\n')}>
            <div className="flex flex-wrap gap-2.5">
              {pickedResult.map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="rounded-xl border border-teal-200 dark:border-teal-800 bg-teal-50 dark:bg-teal-950/40 px-4 py-2 text-base font-bold text-teal-800 dark:text-teal-300"
                >
                  #{i + 1} {name}
                </span>
              ))}
            </div>
          </ResultBox>
        )}

        {mode === 'groups' && groupsResult.length > 0 && (
          <ResultBox
            title="ผลการแบ่งกลุ่มแบบสุ่ม"
            copyText={groupsResult.map((g, idx) => `กลุ่ม ${idx + 1}: ${g.join(', ')}`).join('\n')}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {groupsResult.map((members, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-3"
                >
                  <div className="text-xs font-bold text-teal-700 dark:text-teal-400 mb-1.5">
                    กลุ่มที่ {idx + 1} ({members.length} คน)
                  </div>
                  <ul className="space-y-1 text-sm text-slate-800 dark:text-slate-200">
                    {members.map((m, j) => (
                      <li key={j}>• {m}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </ResultBox>
        )}

        {mode === 'number' && numberResult !== null && (
          <ResultBox title="ตัวเลขที่สุ่มได้" copyText={String(numberResult)}>
            <div className="text-4xl font-mono font-bold text-teal-700 dark:text-teal-400 tabular-nums">
              {numberResult.toLocaleString('th-TH')}
            </div>
          </ResultBox>
        )}
      </div>
    </ToolLayout>
  );
}
