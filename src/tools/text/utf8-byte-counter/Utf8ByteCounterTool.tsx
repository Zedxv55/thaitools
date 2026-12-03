import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ToolLayout } from '../../../components/shared';
import { countUtf8Bytes } from '../../../utils/thaiTextAdvanced';

export default function Utf8ByteCounterTool() {
  const tool = getToolBySlug('utf8-byte-counter')!;
  const [text, setText] = useState('สวัสดี ThaiTools 🚀');

  const stats = useMemo(() => countUtf8Bytes(text), [text]);
  const charDetails = useMemo(() => {
    const encoder = new TextEncoder();
    return Array.from(text)
      .slice(0, 60)
      .map((ch) => {
        const bytes = Array.from(encoder.encode(ch))
          .map((b) => b.toString(16).toUpperCase().padStart(2, '0'))
          .join(' ');
        const cp = ch.codePointAt(0) ?? 0;
        return {
          ch,
          codePoint: `U+${cp.toString(16).toUpperCase().padStart(4, '0')}`,
          utf8Hex: bytes,
          byteLen: encoder.encode(ch).length,
        };
      });
  }, [text]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">จำนวนตัวอักษร (Unicode Code Points)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.characters.toLocaleString('th-TH')}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">ขนาดไบต์ UTF-8 (ใช้จริงในฐานข้อมูล/API)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-teal-700 dark:text-teal-400">
              {stats.utf8Bytes.toLocaleString('th-TH')} bytes
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4">
            <p className="text-xs text-slate-500 dark:text-slate-400">ขนาดไบต์ UTF-16 (JavaScript .length × 2)</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
              {stats.utf16Bytes.toLocaleString('th-TH')} bytes
            </p>
          </div>
        </div>

        <div>
          <label htmlFor="utf8-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            ข้อความที่ต้องการตรวจสอบขนาดไบต์และรหัส Unicode
          </label>
          <textarea
            id="utf8-input"
            rows={4}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="พิมพ์ภาษาไทย อังกฤษ หรือ Emoji เพื่อดูจำนวนไบต์จริง (ภาษาไทย 1 ตัว = 3 bytes ใน UTF-8)..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm sm:text-base text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
          />
        </div>

        {charDetails.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-900 text-xs uppercase text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-2.5">ตัวอักษร</th>
                  <th className="px-4 py-2.5">Unicode</th>
                  <th className="px-4 py-2.5">UTF-8 Hex</th>
                  <th className="px-4 py-2.5 text-right">จำนวนไบต์</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950">
                {charDetails.map((item, idx) => (
                  <tr key={idx}>
                    <td className="px-4 py-2 font-medium text-slate-900 dark:text-white">
                      {item.ch === ' ' ? '(Space)' : item.ch === '\n' ? '(Newline)' : item.ch}
                    </td>
                    <td className="px-4 py-2 font-mono-code text-slate-600 dark:text-slate-300">{item.codePoint}</td>
                    <td className="px-4 py-2 font-mono-code text-teal-700 dark:text-teal-400">{item.utf8Hex}</td>
                    <td className="px-4 py-2 text-right tabular-nums text-slate-700 dark:text-slate-300">
                      {item.byteLen} byte{item.byteLen > 1 ? 's' : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </ToolLayout>
  );
}
