import fs from 'node:fs';
import path from 'node:path';
import {
  GUIDES_DIR,
  REGISTRY_PATH,
  ROOT,
  loadCategories,
  loadToolGuideFile,
  loadToolsRegistry,
} from './lib/registryLoader.mjs';

function countThaiAndEnglishWords(text) {
  if (!text) return 0;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('th', { granularity: 'word' });
    let count = 0;
    for (const s of seg.segment(text)) {
      if (s.isWordLike) count++;
    }
    return count;
  }
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function loadAvailableToolIcons() {
  const iconFile = path.join(ROOT, 'src/components/shared/ToolIcon.tsx');
  const raw = fs.readFileSync(iconFile, 'utf8');
  const match = raw.match(/export const ICON_MAP\s*=\s*\{([\s\S]*?)\}\s*as\s*const/);
  if (!match) return new Set();
  const names = match[1]
    .split(',')
    .map((s) => s.trim().split(':')[0].trim())
    .filter(Boolean);
  return new Set(names);
}

function main() {
  const errors = [];
  const categories = loadCategories();
  const validCategoryIds = new Set(categories.map((c) => c.id));
  const validIcons = loadAvailableToolIcons();
  const tools = loadToolsRegistry();

  if (!Array.isArray(tools) || tools.length === 0) {
    console.error('❌ TOOLS_REGISTRY ว่างเปล่าหรือไม่สามารถโหลดได้');
    process.exit(1);
  }

  for (const cat of categories) {
    if (validIcons.size > 0 && !validIcons.has(cat.icon)) {
      errors.push(`[category:${cat.id}] ไอคอน "${cat.icon}" ไม่มีอยู่ใน ToolIcon.tsx ICON_MAP`);
    }
  }

  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenDescriptions = new Set();
  const seenIntros = new Set();
  const seenLongSentences = new Map();
  const allSlugs = new Set(tools.map((t) => t.slug));

  const BOILERPLATE_DESC_PATTERNS = [
    /^เครื่องมือออนไลน์ฟรีสำหรับ/,
    /ประมวลผลในเบราว์เซอร์ 100% ปลอดภัย ไม่เก็บข้อมูล$/,
  ];

  for (const tool of tools) {
    const label = tool.slug || tool.id || '(unknown)';

    // Required metadata fields
    for (const field of ['id', 'slug', 'title', 'titleEn', 'description', 'category', 'icon', 'relatedSlugs', 'component']) {
      if (!tool[field]) {
        errors.push(`[${label}] ขาดฟิลด์จำเป็น: ${field}`);
      }
    }

    if ('seoGuide' in tool) {
      errors.push(`[${label}] ห้ามใส่ seoGuide ใน toolsRegistry.ts ให้แยกเก็บไว้ใน src/data/guides/${label}.ts`);
    }

    // Anti-Thin Content check on description
    const desc = (tool.description || '').trim();
    if (desc.length < 80) {
      errors.push(`[${label}] description สั้นเกินไป (${desc.length} ตัวอักษร, ต้องอย่างน้อย 80 ตัวอักษร)`);
    }
    if (seenDescriptions.has(desc)) {
      errors.push(`[${label}] description ซ้ำกับเครื่องมืออื่น`);
    }
    seenDescriptions.add(desc);
    for (const pat of BOILERPLATE_DESC_PATTERNS) {
      if (pat.test(desc)) {
        errors.push(`[${label}] description เข้าข่ายประโยคเทมเพลตสำเร็จรูป (${pat.source})`);
      }
    }

    if (!Array.isArray(tool.keywords) || tool.keywords.length < 2) {
      errors.push(`[${label}] keywords ต้องมีอย่างน้อย 2 คำค้นหา`);
    }

    if (validIcons.size > 0 && tool.icon && !validIcons.has(tool.icon)) {
      errors.push(`[${label}] ไอคอน "${tool.icon}" ไม่มีอยู่ใน ToolIcon.tsx ICON_MAP`);
    }

    // Kebab-case & uniqueness
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tool.slug || '')) {
      errors.push(`[${label}] slug ต้องเป็นภาษาอังกฤษแบบ kebab-case เท่านั้น`);
    }
    if (seenIds.has(tool.id)) {
      errors.push(`[${label}] id "${tool.id}" ซ้ำกับเครื่องมืออื่น`);
    }
    seenIds.add(tool.id);

    if (seenSlugs.has(tool.slug)) {
      errors.push(`[${label}] slug "${tool.slug}" ซ้ำกับเครื่องมืออื่น`);
    }
    seenSlugs.add(tool.slug);

    // Category check against src/data/categories.ts
    if (!validCategoryIds.has(tool.category)) {
      errors.push(`[${label}] category "${tool.category}" ไม่มีอยู่ใน src/data/categories.ts`);
    }

    // Separate guide file validation (src/data/guides/<slug>.ts)
    const guide = loadToolGuideFile(tool.slug);
    if (!guide) {
      errors.push(`[${label}] ไม่พบไฟล์คู่มือ src/data/guides/${tool.slug}.ts หรือไม่มี export default`);
    } else {
      const { intro = '', steps = [], faq = [], tips = [] } = guide;
      const cleanIntro = intro.trim();

      if (seenIntros.has(cleanIntro)) {
        errors.push(`[${label}] seoGuide.intro ซ้ำกับเครื่องมืออื่น (ห้ามก๊อปปี้เนื้อหาซ้ำ)`);
      }
      seenIntros.add(cleanIntro);

      if (cleanIntro.length < 360) {
        errors.push(`[${label}] seoGuide.intro สั้นเกินไป (${cleanIntro.length} ตัวอักษร, ต้องอย่างน้อย 360 ตัวอักษร)`);
      }
      const introWordCount = countThaiAndEnglishWords(cleanIntro);
      if (introWordCount < 70) {
        errors.push(`[${label}] seoGuide.intro มีคำน้อยเกินไป (${introWordCount} คำ, ต้องอย่างน้อย 70 คำ)`);
      }

      if (!Array.isArray(steps) || steps.length < 4) {
        errors.push(`[${label}] seoGuide.steps ต้องมีอย่างน้อย 4 ขั้นตอน (ปัจจุบันมี ${steps?.length || 0})`);
      }
      if (!Array.isArray(tips) || tips.length < 2) {
        errors.push(`[${label}] seoGuide.tips ต้องมีอย่างน้อย 2 ข้อ`);
      }
      if (!Array.isArray(faq) || faq.length < 4) {
        errors.push(`[${label}] seoGuide.faq ต้องมีอย่างน้อย 4 ข้อ (ปัจจุบันมี ${faq?.length || 0})`);
      } else {
        faq.forEach((item, idx) => {
          if (!item?.q?.trim() || !item?.a?.trim()) {
            errors.push(`[${label}] seoGuide.faq ข้อที่ ${idx + 1} ขาดคำถามหรือคำตอบ`);
          }
        });
      }

      const chunks = [
        cleanIntro,
        ...(Array.isArray(steps) ? steps : []),
        ...(Array.isArray(tips) ? tips : []),
        ...(Array.isArray(faq) ? faq.flatMap((f) => [f.q, f.a]) : []),
      ];

      for (const chunk of chunks) {
        const lines = String(chunk || '').split(/\n+/);
        for (const line of lines) {
          const clean = line.trim();
          if (clean.length >= 50) {
            const owner = seenLongSentences.get(clean);
            if (owner && owner !== label) {
              errors.push(`[${label}] พบประโยคคู่มือซ้ำกับ "${owner}": "${clean.slice(0, 60)}..."`);
            } else {
              seenLongSentences.set(clean, label);
            }
          }
        }
      }

      const fullGuideText = chunks.join(' ');
      const wordCount = countThaiAndEnglishWords(fullGuideText);
      if (wordCount < 200) {
        errors.push(`[${label}] seoGuide สั้นเกินไป (${wordCount} คำ, ต้องอย่างน้อย 200 คำ)`);
      }
    }

    // relatedSlugs check
    if (!Array.isArray(tool.relatedSlugs) || tool.relatedSlugs.length < 2) {
      errors.push(`[${label}] relatedSlugs ต้องระบุอย่างน้อย 2 เครื่องมือที่เกี่ยวข้อง`);
    } else {
      const seenRel = new Set();
      for (const rel of tool.relatedSlugs) {
        if (rel === tool.slug) {
          errors.push(`[${label}] relatedSlugs ห้ามอ้างอิงถึงตัวเอง (${rel})`);
        }
        if (!allSlugs.has(rel)) {
          errors.push(`[${label}] relatedSlugs อ้างอิงถึง slug ที่ไม่มีอยู่จริง: "${rel}"`);
        }
        if (seenRel.has(rel)) {
          errors.push(`[${label}] relatedSlugs มี slug ซ้ำ: "${rel}"`);
        }
        seenRel.add(rel);
      }
    }

    // Component file existence check
    if (typeof tool.component === 'string') {
      const resolvedBase = path.resolve(path.dirname(REGISTRY_PATH), tool.component);
      const candidates = [
        resolvedBase,
        `${resolvedBase}.tsx`,
        `${resolvedBase}.ts`,
        path.join(resolvedBase, 'index.tsx'),
      ];
      const found = candidates.find((p) => fs.existsSync(p) && fs.statSync(p).isFile());
      if (!found) {
        errors.push(`[${label}] ไม่พบไฟล์ component ที่อ้างอิง: ${tool.component}`);
      } else {
        const compSrc = fs.readFileSync(found, 'utf8');
        if (!/export\s+default\s+/.test(compSrc)) {
          errors.push(`[${label}] ไฟล์ component ต้องมี export default: ${path.relative(ROOT, found)}`);
        }
      }
    }
  }

  // Check for orphan guide files
  if (fs.existsSync(GUIDES_DIR)) {
    const files = fs.readdirSync(GUIDES_DIR).filter((f) => f.endsWith('.ts') && f !== 'index.ts');
    for (const file of files) {
      const slug = file.replace(/\.ts$/, '');
      if (!allSlugs.has(slug)) {
        errors.push(`[guides/${file}] พบไฟล์คู่มือที่ไม่ได้ลงทะเบียนใน toolsRegistry.ts`);
      }
    }
  }

  if (errors.length > 0) {
    console.error(`\n❌ Registry Validation ล้มเหลว (${errors.length} ข้อผิดพลาด):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`✅ ตรวจสอบ Registry และ Guides ผ่านสมบูรณ์ (${tools.length} เครื่องมือ, ${categories.length} หมวดหมู่)`);
}

main();
