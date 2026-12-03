import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';
import { decodeJwtToken } from '../../../utils/devUtils';

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IuC4quC4oeC4iuC4suC4oiDguYPguIjguJTguLkiLCJyb2xlIjoiYWRtaW4iLCJpYXQiOjE3NDAwMDAwMDAsImV4cCI6MTk5OTk5OTk5OX0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

export default function JwtDecoderTool() {
  const tool = getToolBySlug('jwt-decoder')!;
  const [token, setToken] = useState(SAMPLE_JWT);

  const { decoded, error } = useMemo(() => {
    if (!token.trim()) return { decoded: null, error: null };
    try {
      return { decoded: decodeJwtToken(token), error: null };
    } catch (err) {
      return {
        decoded: null,
        error: err instanceof Error ? err.message : 'ไม่สามารถถอดรหัส JWT Token ได้',
      };
    }
  }, [token]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="jwt-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
            วาง JWT Token ที่นี่ (ถอดรหัสในเครื่อง 100% — ไม่ส่ง Token ออกจากเบราว์เซอร์)
          </label>
          <textarea
            id="jwt-input"
            rows={4}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="eyJhbGciOi..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 font-mono-code text-xs sm:text-sm text-slate-900 dark:text-slate-100 focus:outline-2 focus:outline-teal-600 break-all"
          />
        </div>

        <ErrorBox message={error} />

        {decoded && (
          <>
            {(decoded.issuedAtIso || decoded.expiresAtIso) && (
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-4 text-xs sm:text-sm">
                {decoded.issuedAtIso && (
                  <span className="text-slate-600 dark:text-slate-300">
                    ออกเมื่อ (iat): <strong className="font-mono-code">{decoded.issuedAtIso}</strong>
                  </span>
                )}
                {decoded.expiresAtIso && (
                  <span className="text-slate-600 dark:text-slate-300">
                    หมดอายุ (exp): <strong className="font-mono-code">{decoded.expiresAtIso}</strong>{' '}
                    <span
                      className={`ml-1 font-semibold ${
                        decoded.isExpired ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'
                      }`}
                    >
                      ({decoded.isExpired ? 'หมดอายุแล้ว' : 'ยังไม่หมดอายุ'})
                    </span>
                  </span>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <ResultBox title="HEADER (อัลกอริทึม & ประเภท)" value={JSON.stringify(decoded.header, null, 2)} mono />
              <ResultBox title="PAYLOAD (ข้อมูล Claims)" value={JSON.stringify(decoded.payload, null, 2)} mono />
            </div>

            <ResultBox title="VERIFY SIGNATURE (ส่วนลายเซ็น Base64URL)" value={decoded.signature} mono />
          </>
        )}
      </div>
    </ToolLayout>
  );
}
