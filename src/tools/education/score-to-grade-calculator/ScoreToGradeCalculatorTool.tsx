import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { scoreToThaiGrade, THAI_STANDARD_GRADES } from '../../../utils/educationUtils';

export default function ScoreToGradeCalculatorTool() {
  const tool = getToolBySlug('score-to-grade-calculator')!;
  const [singleScore, setSingleScore] = useState<number>(78);
  const [maxScore, setMaxScore] = useState<number>(100);
  const [bulkText, setBulkText] = useState<string>('สมชาย 84\nสมหญิง 76.5\nกิตติ 68\nมานี 53\nปรีชา 45');

  const percent = maxScore > 0 ? Math.min(100, Math.max(0, (singleScore / maxScore) * 100)) : 0;
  const singleGrade = scoreToThaiGrade(percent);

  const bulkRows = bulkText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, i) => {
      const parts = line.split(/[\s,\t]+/);
      const last = Number(parts[parts.length - 1]);
      if (Number.isFinite(last)) {
        const name = parts.length > 1 ? parts.slice(0, -1).join(' ') : `คนที่ ${i + 1}`;
        const pct = maxScore > 0 ? Math.min(100, Math.max(0, (last / maxScore) * 100)) : 0;
        const g = scoreToThaiGrade(pct);
        return { name, rawScore: last, pct, grade: g.grade, point: g.point };
      }
      return null;
    })
    .filter((r): r is NonNullable<typeof r> => Boolean(r));

  const summaryTsv = bulkRows
    .map((r) => `${r.name}\t${r.rawScore}\t${r.pct.toFixed(1)}%\t${r.grade}\t${r.point.toFixed(1)}`)
    .join('\n');

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 p-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              คะแนนที่ได้
            </label>
            <input
              type="number"
              min={0}
              step="0.5"
              value={singleScore}
              onChange={(e) => setSingleScore(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
              คะแนนเต็ม (ใช้ร่วมทั้งโหมดเดี่ยวและรายกลุ่ม)
            </label>
            <input
              type="number"
              min={1}
              value={maxScore}
              onChange={(e) => setMaxScore(Number(e.target.value))}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>

        <ResultBox
          title="เกรดที่ได้ตามเกณฑ์มาตรฐาน 8 ระดับ (A–F)"
          copyText={`คะแนน ${singleScore}/${maxScore} (${percent.toFixed(1)}%) = เกรด ${singleGrade.grade} (${singleGrade.point.toFixed(1)})`}
        >
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <div className="text-xs text-slate-500">เกรด</div>
              <div className="text-4xl font-bold text-teal-700 dark:text-teal-400">
                {singleGrade.grade}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">ค่าระดับคะแนน</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {singleGrade.point.toFixed(1)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">ร้อยละ</div>
              <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                {percent.toFixed(1)}%
              </div>
            </div>
            <div className="text-sm text-slate-600 dark:text-slate-300">{singleGrade.label}</div>
          </div>
        </ResultBox>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-900 dark:text-white">
              ตัดเกรดหลายคนพร้อมกัน (พิมพ์ ชื่อ คะแนน บรรทัดละคน)
            </label>
            <textarea
              rows={7}
              value={bulkText}
              onChange={(e) => setBulkText(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 font-mono text-sm"
            />
          </div>

          <div className="space-y-2">
            <ResultBox title={`ผลตัดเกรดรายบุคคล (${bulkRows.length} คน)`} copyText={summaryTsv}>
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500">
                      <th className="py-1.5 pr-3">ชื่อ</th>
                      <th className="py-1.5 pr-3 text-right">คะแนน</th>
                      <th className="py-1.5 pr-3 text-right">ร้อยละ</th>
                      <th className="py-1.5 pr-3 text-center">เกรด</th>
                      <th className="py-1.5 text-right">แต้ม</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {bulkRows.map((r, idx) => (
                      <tr key={idx}>
                        <td className="py-1.5 pr-3 font-medium">{r.name}</td>
                        <td className="py-1.5 pr-3 text-right tabular-nums">{r.rawScore}</td>
                        <td className="py-1.5 pr-3 text-right tabular-nums">{r.pct.toFixed(1)}%</td>
                        <td className="py-1.5 pr-3 text-center font-bold text-teal-700 dark:text-teal-400">
                          {r.grade}
                        </td>
                        <td className="py-1.5 text-right tabular-nums">{r.point.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ResultBox>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 p-4">
          <h3 className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
            ตารางเกณฑ์ตัดเกรดอ้างอิงมาตรฐาน 8 ระดับ
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-center text-xs">
            {THAI_STANDARD_GRADES.map((g) => (
              <div
                key={g.grade}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-2"
              >
                <div className="font-bold text-teal-700 dark:text-teal-400">{g.grade}</div>
                <div className="text-slate-500 tabular-nums">
                  {g.min > 0 ? `≥ ${g.min}%` : '< 50%'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
