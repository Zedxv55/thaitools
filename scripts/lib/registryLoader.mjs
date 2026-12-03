import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformSync } from 'esbuild';

export const ROOT = process.cwd();
export const REGISTRY_PATH = path.join(ROOT, 'src/data/toolsRegistry.ts');
export const CATEGORIES_PATH = path.join(ROOT, 'src/data/categories.ts');
export const GUIDES_DIR = path.join(ROOT, 'src/data/guides');

function evalTsModule(filePath, transformSource = (s) => s) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const code = transformSync(transformSource(raw), { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  vm.runInNewContext(code, { module: mod, exports: mod.exports });
  return mod.exports;
}

export function loadCategories() {
  const exports = evalTsModule(CATEGORIES_PATH);
  return exports.CATEGORIES || [];
}

export function loadToolsRegistry() {
  const exports = evalTsModule(REGISTRY_PATH, (raw) =>
    raw.replace(
      /component:\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)/g,
      'component: "$1"',
    ),
  );
  return exports.TOOLS_REGISTRY || [];
}

export function loadToolGuideFile(slug) {
  const guidePath = path.join(GUIDES_DIR, `${slug}.ts`);
  if (!fs.existsSync(guidePath)) {
    return null;
  }
  const exports = evalTsModule(guidePath);
  return exports.default || null;
}
