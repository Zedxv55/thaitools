import { useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';
import { type ApaCitationInput, buildApaCitation } from '../../../utils/thaiTextAdvanced';

export default function ThaiApaCitationTool() {
  const tool = getToolBySlug('thai-apa-citation')!;
  const [form, setForm] = useState<ApaCitationInput>({
    language: 'th',
    sourceType: 'book',
    authors: 'สมชาย ใจดี',
    year: '2568',
    title: 'หลักการพัฒนาเว็บแอปพลิเคชันสมัยใหม่',
    container: 'สำนักพิมพ์จุฬาลงกรณ์มหาวิทยาลัย',
    volumeIssue: '',
    pages: '',
    urlOrDoi: '',
    accessDate: '',
  });
  const [savedList, setSavedList] = useState<string[]>([]);

  const citation = useMemo(() => buildApaCitation(form), [form]);

  const updateField = <K extends keyof ApaCitationInput>(key: K, val: ApaCitationInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="apa-lang" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ภาษาของแหล่งอ้างอิง
            </label>
            <select
              id="apa-lang"
              value={form.language}
              onChange={(e) => updateField('language', e.target.value as 'th' | 'en')}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="th">ภาษาไทย (ปี พ.ศ. เช่น 2568)</option>
              <option value="en">ภาษาอังกฤษ (ปี ค.ศ. เช่น 2026)</option>
            </select>
          </div>
          <div>
            <label htmlFor="apa-type" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ประเภทเอกสาร (APA 7th)
            </label>
            <select
              id="apa-type"
              value={form.sourceType}
              onChange={(e) => updateField('sourceType', e.target.value as ApaCitationInput['sourceType'])}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            >
              <option value="book">หนังสือ / ตำรา (Book)</option>
              <option value="article">บทความวารสารวิชาการ (Journal Article)</option>
              <option value="website">เว็บไซต์ / บทความออนไลน์ (Website)</option>
              <option value="thesis">วิทยานิพนธ์ / สารนิพนธ์ (Thesis)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="apa-authors" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่อผู้แต่ง / หน่วยงาน
            </label>
            <input
              id="apa-authors"
              type="text"
              value={form.authors}
              onChange={(e) => updateField('authors', e.target.value)}
              placeholder={form.language === 'th' ? 'เช่น สมชาย ใจดี (ใส่ชื่อ-สกุลได้เลย)' : 'เช่น Smith, J. A.'}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="apa-year" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ปีที่พิมพ์ / เผยแพร่
            </label>
            <input
              id="apa-year"
              type="text"
              value={form.year}
              onChange={(e) => updateField('year', e.target.value)}
              placeholder={form.language === 'th' ? 'เช่น 2568' : 'เช่น 2025'}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="apa-title" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              ชื่อเรื่อง / ชื่อหนังสือ / ชื่อบทความ
            </label>
            <input
              id="apa-title"
              type="text"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="apa-container" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              {form.sourceType === 'book'
                ? 'สำนักพิมพ์'
                : form.sourceType === 'article'
                  ? 'ชื่อวารสาร'
                  : form.sourceType === 'website'
                    ? 'ชื่อเว็บไซต์'
                    : 'ชื่อมหาวิทยาลัย'}
            </label>
            <input
              id="apa-container"
              type="text"
              value={form.container}
              onChange={(e) => updateField('container', e.target.value)}
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="apa-url" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              URL หรือ DOI (ถ้ามี)
            </label>
            <input
              id="apa-url"
              type="text"
              value={form.urlOrDoi}
              onChange={(e) => updateField('urlOrDoi', e.target.value)}
              placeholder="https://... หรือ https://doi.org/..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
            />
          </div>

          {form.sourceType === 'article' && (
            <>
              <div>
                <label htmlFor="apa-vol" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  ปีที่ (ฉบับที่) เช่น 12(2)
                </label>
                <input
                  id="apa-vol"
                  type="text"
                  value={form.volumeIssue}
                  onChange={(e) => updateField('volumeIssue', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="apa-pages" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  เลขหน้า เช่น 45-62
                </label>
                <input
                  id="apa-pages"
                  type="text"
                  value={form.pages}
                  onChange={(e) => updateField('pages', e.target.value)}
                  className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
                />
              </div>
            </>
          )}

          {form.sourceType === 'website' && (
            <div className="sm:col-span-2">
              <label htmlFor="apa-access" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                วันที่สืบค้น (ไม่บังคับ สำหรับเว็บไซต์ที่เปลี่ยนแปลงบ่อย)
              </label>
              <input
                id="apa-access"
                type="text"
                value={form.accessDate}
                onChange={(e) => updateField('accessDate', e.target.value)}
                placeholder={form.language === 'th' ? 'เช่น 15 มีนาคม 2569' : 'เช่น March 15, 2026'}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>
          )}
        </div>

        <ResultBox
          title="รายการอ้างอิง APA 7th"
          value={citation}
          actions={
            <button
              type="button"
              onClick={() => setSavedList((prev) => Array.from(new Set([...prev, citation])))}
              className="inline-flex items-center gap-1 rounded-lg bg-teal-600 hover:bg-teal-700 px-3 py-1.5 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>เพิ่มเข้ารายการ</span>
            </button>
          }
        />

        {savedList.length > 0 && (
          <ResultBox
            title={`รายการบรรณานุกรมที่รวบรวม (${savedList.length} รายการ)`}
            value={savedList.slice().sort((a, b) => a.localeCompare(b, 'th')).join('\n')}
            actions={
              <button
                type="button"
                onClick={() => setSavedList([])}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>ล้างรายการ</span>
              </button>
            }
          />
        )}
      </div>
    </ToolLayout>
  );
}
