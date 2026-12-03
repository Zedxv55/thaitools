import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

type SchemaKind = 'FAQPage' | 'Article' | 'LocalBusiness';

export default function SchemaMarkupGeneratorTool() {
  const tool = getToolBySlug('schema-markup-generator')!;
  const [kind, setKind] = useState<SchemaKind>('FAQPage');
  const [faqs, setFaqs] = useState([
    { q: 'ใช้งานเครื่องมือนี้ฟรีหรือไม่?', a: 'ใช้งานได้ฟรี 100% ไม่มีค่าใช้จ่ายและไม่ต้องสมัครสมาชิก' },
    { q: 'ข้อมูลไฟล์ถูกเก็บไว้ที่เซิร์ฟเวอร์ไหม?', a: 'ไม่เก็บข้อมูล การประมวลผลทั้งหมดทำงานในเบราว์เซอร์ของคุณ' },
  ]);
  const [article, setArticle] = useState({
    headline: 'คู่มือคำนวณภาษี 2569 ฉบับเข้าใจง่าย',
    author: 'ทีมงาน ThaiTools',
    datePublished: '2026-03-01',
    url: 'https://example.com/article',
  });
  const [biz, setBiz] = useState({
    name: 'ร้านกาแฟอุ่นใจ',
    telephone: '02-123-4567',
    street: '99 ถนนสุขุมวิท แขวงคลองเตย',
    city: 'กรุงเทพมหานคร',
    url: 'https://example.com',
  });

  const jsonLd = useMemo(() => {
    let payload: Record<string, unknown>;
    if (kind === 'FAQPage') {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs
          .filter((f) => f.q.trim() && f.a.trim())
          .map((f) => ({
            '@type': 'Question',
            name: f.q.trim(),
            acceptedAnswer: { '@type': 'Answer', text: f.a.trim() },
          })),
      };
    } else if (kind === 'Article') {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: article.headline,
        author: { '@type': 'Person', name: article.author },
        datePublished: article.datePublished,
        mainEntityOfPage: article.url,
      };
    } else {
      payload = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: biz.name,
        telephone: biz.telephone,
        url: biz.url,
        address: {
          '@type': 'PostalAddress',
          streetAddress: biz.street,
          addressLocality: biz.city,
          addressCountry: 'TH',
        },
      };
    }
    return `<script type="application/ld+json">\n${JSON.stringify(payload, null, 2)}\n</script>`;
  }, [kind, faqs, article, biz]);

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {(['FAQPage', 'Article', 'LocalBusiness'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKind(k)}
              className={`rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium ${
                kind === k
                  ? 'border-teal-600 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        {kind === 'FAQPage' && (
          <div className="space-y-3">
            {faqs.map((item, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-teal-700 dark:text-teal-400">ข้อที่ {idx + 1}</span>
                  {faqs.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                      className="text-rose-600 text-xs inline-flex items-center gap-1"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>ลบ</span>
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  aria-label={`คำถามข้อที่ ${idx + 1}`}
                  value={item.q}
                  onChange={(e) =>
                    setFaqs((prev) => prev.map((f, i) => (i === idx ? { ...f, q: e.target.value } : f)))
                  }
                  placeholder="คำถาม"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-sm"
                />
                <textarea
                  rows={2}
                  aria-label={`คำตอบข้อที่ ${idx + 1}`}
                  value={item.a}
                  onChange={(e) =>
                    setFaqs((prev) => prev.map((f, i) => (i === idx ? { ...f, a: e.target.value } : f)))
                  }
                  placeholder="คำตอบ"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-2.5 text-sm"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setFaqs((prev) => [...prev, { q: '', a: '' }])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-teal-600 px-3 py-1.5 text-xs font-medium text-teal-700 dark:text-teal-300"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>เพิ่มคำถาม-คำตอบ</span>
            </button>
          </div>
        )}

        {kind === 'Article' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium mb-1">หัวข้อบทความ (Headline)</label>
              <input
                type="text"
                value={article.headline}
                onChange={(e) => setArticle({ ...article, headline: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">ชื่อผู้เขียน (Author)</label>
              <input
                type="text"
                value={article.author}
                onChange={(e) => setArticle({ ...article, author: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">วันที่เผยแพร่</label>
              <input
                type="date"
                value={article.datePublished}
                onChange={(e) => setArticle({ ...article, datePublished: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {kind === 'LocalBusiness' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium mb-1">ชื่อธุรกิจ / ร้านค้า</label>
              <input
                type="text"
                value={biz.name}
                onChange={(e) => setBiz({ ...biz, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">เบอร์โทรศัพท์</label>
              <input
                type="text"
                value={biz.telephone}
                onChange={(e) => setBiz({ ...biz, telephone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">ที่อยู่</label>
              <input
                type="text"
                value={biz.street}
                onChange={(e) => setBiz({ ...biz, street: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">จังหวัด</label>
              <input
                type="text"
                value={biz.city}
                onChange={(e) => setBiz({ ...biz, city: e.target.value })}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        )}

        <ResultBox title="โค้ด Schema Markup (JSON-LD)" value={jsonLd} mono />
      </div>
    </ToolLayout>
  );
}
