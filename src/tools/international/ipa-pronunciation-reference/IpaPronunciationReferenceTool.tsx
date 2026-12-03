import { useMemo, useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ResultBox, ToolLayout } from '../../../components/shared';

const IPA_ITEMS = [
  { symbol: '/θ/', group: 'พยัญชนะ', example: 'think, bath', thaiTip: 'แลบลิ้นแตะฟันบนเบา ๆ พ่นลมออก คล้าย ซ+ท ไม่สั่นคอ', contrast: 'ต่างจาก /t/ และ /s/' },
  { symbol: '/ð/', group: 'พยัญชนะ', example: 'this, mother', thaiTip: 'วางลิ้นแตะฟันบนเหมือน /θ/ แต่สั่นเส้นเสียงในลำคอ', contrast: 'คนไทยมักออกเสียงเป็น ด ซึ่งต่างจากภาษาอังกฤษแท้' },
  { symbol: '/ʃ/', group: 'พยัญชนะ', example: 'ship, wash', thaiTip: 'ห่อปากเล็กน้อยพ่นลมยาว คล้าย ช แต่ไม่มีเสียงระเบิด', contrast: 'ต่างจาก /tʃ/ ในคำว่า chip' },
  { symbol: '/v/', group: 'พยัญชนะ', example: 'very, love', thaiTip: 'ฟันบนแตะริมฝีปากล่างเบา ๆ แล้วสั่นเส้นเสียง', contrast: 'คนไทยมักเผลอออกเสียงเป็น ว /w/ ทำให้ love ฟังคล้าย law' },
  { symbol: '/z/', group: 'พยัญชนะ', example: 'zoo, busy', thaiTip: 'ออกเสียงเหมือน ซ แต่สั่นเส้นเสียงในลำคอตลอดเวลา', contrast: 'ต่างจาก /s/ ใน sue' },
  { symbol: '/r/', group: 'พยัญชนะ', example: 'rice, red', thaiTip: 'ม้วนปลายลิ้นถอยหลังห้ามแตะเพดานปาก (ไม่รัวลิ้นแบบ ร)', contrast: 'ต่างจาก /l/ ใน lice ที่ปลายลิ้นแตะหลังฟันบน' },
  { symbol: '/æ/', group: 'สระ', example: 'cat, bad', thaiTip: 'อ้าปากกว้างออกเสียง แอะ-แอ กึ่งกลาง เปิดขากรรไกรชัด', contrast: 'ต่างจาก /e/ ในคำว่า bed' },
  { symbol: '/iː/', group: 'สระ', example: 'sheep, beat', thaiTip: 'ฉีกมุมปากยิ้มเล็กน้อยลากเสียง อี ยาวชัด', contrast: 'ต่างจาก /ɪ/ ใน ship ที่สั้นและผ่อนคลายกว่า' },
  { symbol: '/ə/', group: 'สระ', example: 'about, sofa', thaiTip: 'สระ Schwa เสียง เออะ เบา สั้น ไม่เน้นพยางค์', contrast: 'พบมากที่สุดในพยางค์ที่ไม่ได้ลงเสียงหนัก (Unstressed)' },
] as const;

export default function IpaPronunciationReferenceTool() {
  const tool = getToolBySlug('ipa-pronunciation-reference')!;
  const [filter, setFilter] = useState<'ทั้งหมด' | 'พยัญชนะ' | 'สระ'>('ทั้งหมด');
  const list = useMemo(
    () => (filter === 'ทั้งหมด' ? IPA_ITEMS : IPA_ITEMS.filter((i) => i.group === filter)),
    [filter],
  );

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div className="flex flex-wrap gap-2">
          {(['ทั้งหมด', 'พยัญชนะ', 'สระ'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border ${
                filter === tab
                  ? 'bg-teal-600 text-white border-teal-600'
                  : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <ResultBox
          title="ตารางเทียบสัทอักษรสากล IPA สำหรับคนไทย"
          copyText={list.map((i) => `${i.symbol} (${i.example}): ${i.thaiTip}`).join('\n')}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {list.map((item) => (
              <div key={item.symbol} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-bold text-teal-700 dark:text-teal-400">{item.symbol}</span>
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                    {item.example}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{item.thaiTip}</p>
                <p className="text-xs text-slate-500">{item.contrast}</p>
              </div>
            ))}
          </div>
        </ResultBox>
      </div>
    </ToolLayout>
  );
}
