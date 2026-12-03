import { useMemo, useState } from 'react';
import { ArrowLeftRight } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import {
  decodeBase64Utf8,
  decodeUrlSafe,
  encodeBase64Utf8,
  encodeUrlSafe,
} from '../../../utils/textUtils';

type CodecKind = 'base64' | 'url';
type Direction = 'encode' | 'decode';

export default function Base64UrlEncoderTool() {
  const tool = getToolBySlug('base64-url-encoder')!;
  const [codec, setCodec] = useState<CodecKind>('base64');
  const [direction, setDirection] = useState<Direction>('encode');
  const [input, setInput] = useState<string>('สวัสดีประเทศไทย ThaiTools 2026');

  const outcome = useMemo(() => {
    if (!input) {
      return { output: '', error: null };
    }
    try {
      let output = '';
      if (codec === 'base64') {
        output = direction === 'encode' ? encodeBase64Utf8(input) : decodeBase64Utf8(input);
      } else {
        output = direction === 'encode' ? encodeUrlSafe(input) : decodeUrlSafe(input);
      }
      return { output, error: null };
    } catch (err) {
      return {
        output: '',
        error: err instanceof Error ? err.message : 'ไม่สามารถแปลงข้อมูลได้',
      };
    }
  }, [codec, direction, input]);

  const handleSwap = () => {
    if (!outcome.output || outcome.error) return;
    setInput(outcome.output);
    setDirection((d) => (d === 'encode' ? 'decode' : 'encode'));
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 p-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setCodec('base64')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  codec === 'base64'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Base64 (UTF-8)
              </button>
              <button
                type="button"
                onClick={() => setCodec('url')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  codec === 'url'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                URL Encode / Decode
              </button>
            </div>

            <div className="inline-flex rounded-lg bg-slate-200/70 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setDirection('encode')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  direction === 'encode'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                เข้ารหัส (Encode)
              </button>
              <button
                type="button"
                onClick={() => setDirection('decode')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  direction === 'decode'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                ถอดรหัส (Decode)
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={!outcome.output || Boolean(outcome.error)}
            onClick={handleSwap}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 disabled:opacity-40"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>สลับผลลัพธ์เป็น Input</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="codec-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
                ข้อมูลนำเข้า ({direction === 'encode' ? 'ข้อความปกติ' : codec === 'base64' ? 'Base64 String' : 'URL Encoded'})
              </label>
              <button
                type="button"
                onClick={() => setInput('')}
                className="text-xs text-rose-600 dark:text-rose-400 hover:underline"
              >
                ล้าง
              </button>
            </div>
            <textarea
              id="codec-input"
              rows={8}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              placeholder="พิมพ์หรือวางข้อความที่ต้องการแปลง..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm font-mono-code leading-relaxed text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600"
            />
          </div>

          <div className="space-y-3">
            <ErrorBox message={outcome.error} />
            {!outcome.error && (
              <ResultBox
                title={`ผลลัพธ์ (${direction === 'encode' ? 'Encoded' : 'Decoded'})`}
                value={outcome.output}
                copyText={outcome.output}
                mono
              />
            )}
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}
