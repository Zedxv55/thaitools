import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformSync } from 'esbuild';

const ROOT = process.cwd();
const REGISTRY_PATH = path.join(ROOT, 'src/data/toolsRegistry.ts');
const CATEGORIES_PATH = path.join(ROOT, 'src/data/categories.ts');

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

function loadCategories() {
  const raw = fs.readFileSync(CATEGORIES_PATH, 'utf8');
  const transformed = transformSync(raw, { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  vm.runInNewContext(transformed, { module: mod, exports: mod.exports });
  return mod.exports.CATEGORIES || [];
}

function loadRegistryWithImportPaths() {
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  // Replace dynamic import paths with string markers so Node can evaluate metadata safely
  const sanitized = raw.replace(
    /component:\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)/g,
    'component: "$1"',
  );
  const transformed = transformSync(sanitized, { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  vm.runInNewContext(transformed, { module: mod, exports: mod.exports });
  return mod.exports.TOOLS_REGISTRY || [];
}

function main() {
  const errors = [];
  const categories = loadCategories();
  const validCategoryIds = new Set(categories.map((c) => c.id));
  const tools = loadRegistryWithImportPaths();

  if (!Array.isArray(tools) || tools.length === 0) {
    console.error('❌ TOOLS_REGISTRY ว่างเปล่าหรือไม่สามารถโหลดได้');
    process.exit(1);
  }

  const seenIds = new Set();
  const seenSlugs = new Set();
  const seenIntros = new Set();
  const allSlugs = new Set(tools.map((t) => t.slug));

  for (const tool of tools) {
    const label = tool.slug || tool.id || '(unknown)';

    // Required fields
    for (const field of ['id', 'slug', 'title', 'titleEn', 'description', 'category', 'icon', 'seoGuide', 'relatedSlugs', 'component']) {
      if (!tool[field]) {
        errors.push(`[${label}] ขาดฟิลด์จำเป็น: ${field}`);
      }
    }

    if (!Array.isArray(tool.keywords) || tool.keywords.length < 2) {
      errors.push(`[${label}] keywords ต้องมีอย่างน้อย 2 คำค้นหา`);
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

    // Category check
    if (!validCategoryIds.has(tool.category)) {
      errors.push(`[${label}] category "${tool.category}" ไม่มีอยู่ใน src/data/categories.ts`);
    }

    // seoGuide validation
    if (tool.seoGuide) {
      const { intro = '', steps = [], faq = [], tips = [] } = tool.seoGuide;

      if (seenIntros.has(intro.trim())) {
        errors.push(`[${label}] seoGuide.intro ซ้ำกับเครื่องมืออื่น (ห้ามก๊อปปี้เนื้อหาซ้ำ)`);
      }
      seenIntros.add(intro.trim());

      if (!Array.isArray(steps) || steps.length < 3) {
        errors.push(`[${label}] seoGuide.steps ต้องมีอย่างน้อย 3 ขั้นตอน`);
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

      const fullGuideText = [
        intro,
        ...(Array.isArray(steps) ? steps : []),
        ...(Array.isArray(tips) ? tips : []),
        ...(Array.isArray(faq) ? faq.flatMap((f) => [f.q, f.a]) : []),
      ].join(' ');

      const wordCount = countThaiAndEnglishWords(fullGuideText);
      if (wordCount < 150) {
        errors.push(`[${label}] seoGuide สั้นเกินไป (${wordCount} คำ, ต้องอย่างน้อย 150 คำ)`);
      }
    }

    // relatedSlugs check
    if (Array.isArray(tool.relatedSlugs)) {
      for (const rel of tool.relatedSlugs) {
        if (rel === tool.slug) {
          errors.push(`[${label}] relatedSlugs ห้ามอ้างอิงถึงตัวเอง (${rel})`);
        }
        if (!allSlugs.has(rel)) {
          errors.push(`[${label}] relatedSlugs อ้างอิงถึง slug ที่ไม่มีอยู่จริง: "${rel}"`);
        }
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

  if (errors.length > 0) {
    console.error(`\n❌ Registry Validation ล้มเหลว (${errors.length} ข้อผิดพลาด):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(`✅ ตรวจสอบ Registry ผ่านสมบูรณ์ (${tools.length} เครื่องมือ, ${categories.length} หมวดหมู่)`);
}

main();
