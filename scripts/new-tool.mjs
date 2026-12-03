import fs from 'node:fs';
import path from 'node:path';
import {
  GUIDES_DIR,
  REGISTRY_PATH,
  ROOT,
  loadCategories,
} from './lib/registryLoader.mjs';

function parseArgs(argv) {
  const args = {};
  for (const token of argv) {
    if (token.startsWith('--')) {
      const [k, ...rest] = token.slice(2).split('=');
      args[k] = rest.join('=') || 'true';
    }
  }
  return args;
}

function toPascalCase(slug) {
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

function main() {
  const categories = loadCategories();
  const validCategories = categories.map((c) => c.id);

  const args = parseArgs(process.argv.slice(2));
  const slug = (args.slug || '').trim();
  const category = (args.category || '').trim();
  const title = (args.title || `เครื่องมือ ${slug}`).trim();
  const titleEn = (args['title-en'] || toPascalCase(slug)).trim();
  const icon = (args.icon || 'Wrench').trim();

  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    console.error('❌ กรุณาระบุ --slug เป็นภาษาอังกฤษ kebab-case เช่น: npm run new-tool -- --slug=thai-id-validator --category=general');
    process.exit(1);
  }

  if (!validCategories.includes(category)) {
    console.error(`❌ --category ต้องเป็นหนึ่งใน (อ้างอิงจาก src/data/categories.ts): ${validCategories.join(', ')}`);
    process.exit(1);
  }

  const registryContent = fs.readFileSync(REGISTRY_PATH, 'utf8');

  if (registryContent.includes(`slug: '${slug}'`) || registryContent.includes(`slug: "${slug}"`)) {
    console.error(`❌ พบ slug "${slug}" อยู่ใน toolsRegistry.ts แล้ว`);
    process.exit(1);
  }

  const componentName = `${toPascalCase(slug)}Tool`;
  const toolDir = path.join(ROOT, 'src/tools', category, slug);
  const toolFile = path.join(toolDir, `${componentName}.tsx`);
  const guideFile = path.join(GUIDES_DIR, `${slug}.ts`);

  if (fs.existsSync(toolFile)) {
    console.error(`❌ มีไฟล์ ${toolFile} อยู่แล้ว`);
    process.exit(1);
  }
  if (fs.existsSync(guideFile)) {
    console.error(`❌ มีไฟล์ ${guideFile} อยู่แล้ว`);
    process.exit(1);
  }

  fs.mkdirSync(toolDir, { recursive: true });
  fs.mkdirSync(GUIDES_DIR, { recursive: true });

  const componentCode = `import { useState } from 'react';
import { getToolBySlug } from '../../../data/toolsRegistry';
import { ErrorBox, ResultBox, ToolLayout } from '../../../components/shared';

export default function ${componentName}() {
  const tool = getToolBySlug('${slug}')!;
  const [input, setInput] = useState<string>('');
  const [output, setOutput] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const handleRun = () => {
    setError(null);
    if (!input.trim()) {
      setError('กรุณากรอกข้อมูลก่อนประมวลผล');
      return;
    }
    setOutput(input.trim());
  };

  return (
    <ToolLayout tool={tool}>
      <div className="space-y-5">
        <div>
          <label htmlFor="${slug}-input" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            ข้อมูลนำเข้า
          </label>
          <textarea
            id="${slug}-input"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="กรอกข้อมูลที่ต้องการประมวลผล..."
            className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3.5 text-sm text-slate-900 dark:text-white"
          />
        </div>

        <button
          type="button"
          onClick={handleRun}
          className="rounded-lg bg-teal-600 hover:bg-teal-700 px-5 py-2 text-sm font-medium text-white transition-colors"
        >
          ประมวลผล
        </button>

        <ErrorBox message={error} />

        {output && <ResultBox title="ผลลัพธ์" value={output} copyText={output} />}
      </div>
    </ToolLayout>
  );
}
`;

  const guideCode = `import type { SeoGuide } from '../../types/tool';

const guide: SeoGuide = {
  intro:
    'เครื่องมือ${title} (${titleEn}) ช่วยให้คุณทำงานได้สะดวกและรวดเร็วบนเบราว์เซอร์โดยไม่ต้องติดตั้งโปรแกรมหรือสมัครสมาชิก ข้อมูลทั้งหมดประมวลผลภายในอุปกรณ์ของคุณเอง 100% จึงมั่นใจได้ในความปลอดภัยและความเป็นส่วนตัว เหมาะสำหรับทั้งบุคคลทั่วไป นักเรียน นักศึกษา และผู้ประกอบการในประเทศไทยที่ต้องการเครื่องมือฟรีที่ใช้งานง่ายและได้ผลลัพธ์ทันที',
  steps: [
    'เตรียมข้อมูลหรือไฟล์ที่ต้องการนำมาใช้งานในเครื่องมือ${title}ให้พร้อม',
    'กรอกข้อมูลหรือวางข้อความลงในช่องรับข้อมูลด้านบนตามรูปแบบที่กำหนด',
    'ปรับแต่งตัวเลือกเสริม (หากมี) และกดปุ่มประมวลผลเพื่อดูผลลัพธ์แบบทันที',
    'ตรวจสอบความถูกต้องของผลลัพธ์ จากนั้นกดปุ่มคัดลอกหรือดาวน์โหลดไฟล์ไปใช้งานต่อได้ทันที',
  ],
  faq: [
    {
      q: 'เครื่องมือ${title}ใช้งานฟรีจริงหรือไม่?',
      a: 'ใช้งานได้ฟรี 100% ไม่มีค่าใช้จ่ายแอบแฝง และไม่จำกัดจำนวนครั้งต่อวัน',
    },
    {
      q: 'ข้อมูลที่กรอกหรือไฟล์ที่นำเข้ามาจะถูกส่งไปยังเซิร์ฟเวอร์หรือไม่?',
      a: 'ไม่ส่งออกนอกเครื่อง การประมวลผลทั้งหมดเกิดขึ้นภายในเบราว์เซอร์ของคุณเองเพื่อความปลอดภัยสูงสุด',
    },
    {
      q: 'สามารถใช้งานเครื่องมือนี้บนโทรศัพท์มือถือได้หรือไม่?',
      a: 'ได้ รองรับการใช้งานทั้งบนสมาร์ทโฟน แท็บเล็ต และคอมพิวเตอร์ทุกขนาดหน้าจอ',
    },
    {
      q: 'หากพบข้อผิดพลาดในการประมวลผลควรทำอย่างไร?',
      a: 'กรุณาตรวจสอบรูปแบบข้อมูลนำเข้าให้ถูกต้องตามคำแนะนำ หรือติดต่อแจ้งทีมงานผ่านหน้าติดต่อเรา',
    },
  ],
  tips: [
    'คุณสามารถปักหมุดเครื่องมือนี้เป็นรายการโปรดเพื่อให้เข้าถึงได้เร็วขึ้นจากหน้าหลัก',
    'ควรตรวจสอบผลลัพธ์ก่อนนำไปใช้งานจริงในเอกสารสำคัญทุกครั้ง',
  ],
};

export default guide;
`;

  const newEntry = `  {
    id: ${JSON.stringify(slug)},
    slug: ${JSON.stringify(slug)},
    title: ${JSON.stringify(title)},
    titleEn: ${JSON.stringify(titleEn)},
    description: ${JSON.stringify(`เครื่องมือออนไลน์ฟรีสำหรับ${title} ประมวลผลในเบราว์เซอร์ 100% ปลอดภัย ไม่เก็บข้อมูล`)},
    keywords: [${JSON.stringify(slug)}, ${JSON.stringify(title)}, ${JSON.stringify(titleEn.toLowerCase())}, "เครื่องมือออนไลน์"],
    category: ${JSON.stringify(category)},
    icon: ${JSON.stringify(icon)},
    relatedSlugs: ["word-counter", "json-formatter"],
    component: () => import(${JSON.stringify(`../tools/${category}/${slug}/${componentName}`)}),
  },
] as const;`;

  const updatedRegistry = registryContent.replace(/\]\s*as\s*const;/, newEntry);
  if (updatedRegistry === registryContent) {
    console.error('❌ ไม่สามารถแทรกรายการลงใน src/data/toolsRegistry.ts ได้');
    process.exit(1);
  }

  fs.writeFileSync(toolFile, componentCode, 'utf8');
  fs.writeFileSync(guideFile, guideCode, 'utf8');
  fs.writeFileSync(REGISTRY_PATH, updatedRegistry, 'utf8');

  console.log(`✅ สร้างเครื่องมือใหม่เรียบร้อยแล้ว:`);
  console.log(`   - Component: src/tools/${category}/${slug}/${componentName}.tsx`);
  console.log(`   - SEO Guide: src/data/guides/${slug}.ts`);
  console.log(`   - Registry:  src/data/toolsRegistry.ts (อย่าลืมปรับแต่ง logic และ seoGuide ให้เฉพาะตัวก่อน deploy!)`);
}

main();
