import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { transformSync } from 'esbuild';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'dist');
const REGISTRY_PATH = path.join(ROOT, 'src/data/toolsRegistry.ts');
const CATEGORIES_PATH = path.join(ROOT, 'src/data/categories.ts');

function getSiteUrl() {
  let url = process.env.VITE_SITE_URL || '';
  if (!url && fs.existsSync(path.join(ROOT, '.env'))) {
    const envRaw = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    const match = envRaw.match(/^VITE_SITE_URL\s*=\s*["']?([^"'\r\n]+)["']?/m);
    if (match) url = match[1];
  }
  return (url || 'https://thaitools.example.com').replace(/\/+$/, '');
}

function loadCategories() {
  const raw = fs.readFileSync(CATEGORIES_PATH, 'utf8');
  const transformed = transformSync(raw, { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  vm.runInNewContext(transformed, { module: mod, exports: mod.exports });
  return mod.exports.CATEGORIES || [];
}

function loadTools() {
  const raw = fs.readFileSync(REGISTRY_PATH, 'utf8');
  const sanitized = raw.replace(
    /component:\s*\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)/g,
    'component: "$1"',
  );
  const transformed = transformSync(sanitized, { loader: 'ts', format: 'cjs' }).code;
  const mod = { exports: {} };
  vm.runInNewContext(transformed, { module: mod, exports: mod.exports });
  return mod.exports.TOOLS_REGISTRY || [];
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPageHtml(templateHtml, { title, description, canonical, jsonLdList = [], bodyHtml }) {
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${escapeHtml(description)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
  );

  const ldScripts = jsonLdList
    .map((schema) => `<script type="application/ld+json">${JSON.stringify(schema)}</script>`)
    .join('\n    ');

  const headInject = `<link rel="canonical" href="${escapeHtml(canonical)}" />\n    <meta property="og:url" content="${escapeHtml(canonical)}" />\n    ${ldScripts}`;
  html = html.replace('</head>', `    ${headInject}\n  </head>`);

  // Inject static semantic HTML inside #root for crawler readability before JS hydrates
  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);
  return html;
}

function writeRouteHtml(routePath, html) {
  const clean = routePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const outPath = clean ? path.join(DIST_DIR, clean, 'index.html') : path.join(DIST_DIR, 'index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ ไม่พบโฟลเดอร์ dist กรุณารัน vite build ก่อน');
    process.exit(1);
  }

  const siteUrl = getSiteUrl();
  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const categories = loadCategories();
  const tools = loadTools();
  const today = new Date().toISOString().slice(0, 10);

  const sitemapUrls = [];

  // 1. Home Page
  const homeBody = `
    <main style="max-width:1100px;margin:0 auto;padding:32px 16px;font-family:sans-serif">
      <h1>ThaiTools – ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย</h1>
      <p>ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล รองรับการจัดการรูปภาพ เอกสาร PDF ข้อความ การเงิน และนักพัฒนา</p>
      <ul>
        ${tools.map((t) => `<li><a href="/tools/${t.slug}">${escapeHtml(t.title)}</a> — ${escapeHtml(t.description)}</li>`).join('')}
      </ul>
    </main>
  `;
  writeRouteHtml(
    '/',
    buildPageHtml(templateHtml, {
      title: 'ThaiTools – ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย 100% ในเบราว์เซอร์',
      description:
        'ศูนย์รวมเครื่องมือออนไลน์ฟรีสำหรับคนไทย จัดการรูปภาพ PDF คำนวณภาษี เงินกู้ BMI แปลงตัวเลขเป็นคำอ่านไทย และสร้าง QR PromptPay ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล',
      canonical: `${siteUrl}/`,
      jsonLdList: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: 'ThaiTools',
          url: siteUrl,
          inLanguage: 'th',
        },
      ],
      bodyHtml: homeBody,
    }),
  );
  sitemapUrls.push({ loc: `${siteUrl}/`, priority: '1.0', changefreq: 'weekly' });

  // 2. Category Pages
  for (const cat of categories) {
    const catTools = tools.filter((t) => t.category === cat.id);
    const canonical = `${siteUrl}/category/${cat.id}`;
    const bodyHtml = `
      <main style="max-width:1100px;margin:0 auto;padding:32px 16px;font-family:sans-serif">
        <nav><a href="/">หน้าหลัก</a> / ${escapeHtml(cat.name)}</nav>
        <h1>เครื่องมือหมวด${escapeHtml(cat.name)} (${escapeHtml(cat.nameEn)})</h1>
        <p>${escapeHtml(cat.description)}</p>
        <ul>
          ${catTools.map((t) => `<li><a href="/tools/${t.slug}">${escapeHtml(t.title)}</a> — ${escapeHtml(t.description)}</li>`).join('')}
        </ul>
      </main>
    `;
    writeRouteHtml(
      `/category/${cat.id}`,
      buildPageHtml(templateHtml, {
        title: `เครื่องมือหมวด${cat.name} (${cat.nameEn}) ออนไลน์ฟรี | ThaiTools`,
        description: cat.description,
        canonical,
        jsonLdList: [
          {
            '@context': 'https://schema.org',
            '@type': 'CollectionPage',
            name: `เครื่องมือหมวด${cat.name}`,
            description: cat.description,
            url: canonical,
            inLanguage: 'th',
          },
        ],
        bodyHtml,
      }),
    );
    sitemapUrls.push({ loc: canonical, priority: '0.8', changefreq: 'weekly' });
  }

  // 3. Tool Pages
  for (const tool of tools) {
    const cat = categories.find((c) => c.id === tool.category);
    const canonical = `${siteUrl}/tools/${tool.slug}`;
    const jsonLdList = [
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: tool.title,
        alternateName: tool.titleEn,
        description: tool.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'All',
        inLanguage: 'th',
        url: canonical,
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'THB' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: tool.seoGuide.faq.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'หน้าหลัก', item: siteUrl },
          ...(cat
            ? [{ '@type': 'ListItem', position: 2, name: cat.name, item: `${siteUrl}/category/${cat.id}` }]
            : []),
          { '@type': 'ListItem', position: cat ? 3 : 2, name: tool.title, item: canonical },
        ],
      },
    ];

    const bodyHtml = `
      <main style="max-width:1100px;margin:0 auto;padding:32px 16px;font-family:sans-serif">
        <nav><a href="/">หน้าหลัก</a> / ${cat ? `<a href="/category/${cat.id}">${escapeHtml(cat.name)}</a> / ` : ''}${escapeHtml(tool.title)}</nav>
        <h1>${escapeHtml(tool.title)}</h1>
        <p>${escapeHtml(tool.description)}</p>
        <p><strong>ประมวลผลในเครื่อง 100% ปลอดภัย ไม่เก็บข้อมูล</strong></p>
        <section>
          <h2>เกี่ยวกับเครื่องมือ</h2>
          <p>${escapeHtml(tool.seoGuide.intro)}</p>
        </section>
        <section>
          <h2>วิธีใช้งาน</h2>
          <ol>${tool.seoGuide.steps.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}</ol>
        </section>
        <section>
          <h2>คำถามที่พบบ่อย (FAQ)</h2>
          ${tool.seoGuide.faq.map((f) => `<h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p>`).join('')}
        </section>
      </main>
    `;

    writeRouteHtml(
      `/tools/${tool.slug}`,
      buildPageHtml(templateHtml, {
        title: `${tool.title} ออนไลน์ฟรี | ThaiTools`,
        description: tool.description,
        canonical,
        jsonLdList,
        bodyHtml,
      }),
    );
    sitemapUrls.push({ loc: canonical, priority: '0.9', changefreq: 'monthly' });
  }

  // 4. Static Informational & Legal Pages
  const staticPages = [
    {
      path: '/about',
      title: 'เกี่ยวกับเรา | ThaiTools',
      description: 'รู้จัก ThaiTools ศูนย์รวมเครื่องมือออนไลน์ฟรีภาษาไทย ประมวลผลในเบราว์เซอร์ 100%',
    },
    {
      path: '/privacy',
      title: 'นโยบายความเป็นส่วนตัว (Privacy Policy) | ThaiTools',
      description: 'นโยบายความเป็นส่วนตัวและการคุ้มครองข้อมูลส่วนบุคคล (PDPA) ของ ThaiTools',
    },
    {
      path: '/terms',
      title: 'เงื่อนไขการใช้งาน | ThaiTools',
      description: 'ข้อกำหนดและเงื่อนไขการใช้งานเครื่องมือออนไลน์ฟรีบน ThaiTools',
    },
    {
      path: '/contact',
      title: 'ติดต่อเรา | ThaiTools',
      description: 'ช่องทางการติดต่อทีมงาน ThaiTools เพื่อแนะนำเครื่องมือหรือแจ้งปัญหา',
    },
  ];

  for (const p of staticPages) {
    const canonical = `${siteUrl}${p.path}`;
    writeRouteHtml(
      p.path,
      buildPageHtml(templateHtml, {
        title: p.title,
        description: p.description,
        canonical,
        bodyHtml: `<main style="max-width:900px;margin:0 auto;padding:32px 16px"><h1>${escapeHtml(p.title)}</h1><p>${escapeHtml(p.description)}</p><p><a href="/">กลับสู่หน้าหลัก</a></p></main>`,
      }),
    );
    sitemapUrls.push({ loc: canonical, priority: '0.5', changefreq: 'yearly' });
  }

  // 5. 404.html fallback for static hosts
  fs.writeFileSync(
    path.join(DIST_DIR, '404.html'),
    buildPageHtml(templateHtml, {
      title: 'ไม่พบหน้าที่ต้องการ (404) | ThaiTools',
      description: 'ไม่พบหน้าเว็บที่คุณกำลังค้นหา',
      canonical: `${siteUrl}/404`,
      bodyHtml: `<main style="max-width:720px;margin:0 auto;padding:48px 16px;text-align:center"><h1>ไม่พบหน้าที่ต้องการ (404)</h1><p><a href="/">กลับสู่หน้าหลัก ThaiTools</a></p></main>`,
    }),
    'utf8',
  );

  // 6. Generate sitemap.xml & robots.txt
  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapUrls
  .map(
    (u) => `  <url>
    <loc>${escapeHtml(u.loc)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${siteUrl}/sitemap.xml
`;
  fs.writeFileSync(path.join(DIST_DIR, 'robots.txt'), robotsTxt, 'utf8');

  console.log(
    `✅ สร้างไฟล์ Prerender HTML (${sitemapUrls.length} หน้า + 404.html), sitemap.xml และ robots.txt เรียบร้อยแล้ว`,
  );
}

main();
