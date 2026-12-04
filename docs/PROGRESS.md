# ความคืบหน้าการปรับปรุงและขยาย ThaiTools (140 → 225+ เครื่องมือ)

อัปเดตอัตโนมัติทุกครั้งที่จบขั้นและจบรอบ (`npm run lint && npm test && npm run build`)

## ฐานเดิมที่เสร็จสมบูรณ์แล้ว (20 → 140 เครื่องมือ)
- ✅ โครงสร้าง `140` เครื่องมือใน `9` หมวดหมู่ (`image`, `pdf`, `text`, `finance`, `life`, `calculator`, `dev`, `education`, `general`) พร้อม `154` หน้า Prerender HTML + `404.html`, `60` unit tests ผ่านครบ

---

## ขั้น 0: ตรวจสภาพล่าสุดเทียบกับเว็บจริง (https://thaitools.zeetos.workers.dev/)
- ✅ **การตรวจสอบเว็บจริงเทียบกับโค้ดในรีโป (3 ธ.ค. 2026)**:
  - **จำนวนจริง**: เว็บจริงและรีโปตรงกันที่ `140` เครื่องมือ, `9` หมวดหมู่, `154` URLs ใน `sitemap.xml`
  - **ปัญหาที่พบจากเว็บจริงและโค้ดปัจจุบัน**:
    1. **Brand Assets & SEO Head**: `public/` ยังมีเฉพาะไฟล์ภาพต้นฉบับใน `public/assets/aistudio/` (ยังไม่มี `logo.png/.webp`, `logo-dark.png/.webp`, `favicon.ico`, `favicon-16/32/48/64.png`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png`, `og-image.png`, `manifest.webmanifest`) บนเว็บจริง `/favicon.ico` และ `/logo.png` จึง fallback เป็น HTML 200 ของ SPA, ไม่มี `og:image`/`twitter:image`, Header/Footer ยังแสดงข้อความ `ThaiTools` แทนภาพโลโก้ และ `canonical` ยังเป็น `https://thaitools.example.com/`
    2. **Header Navigation ไม่ครบ**: Desktop Header แสดงแค่ 6 จาก 9 หมวด (ตกหมวด `ข้อความและภาษาไทย`, `คำนวณและแปลงหน่วย`, `ทั่วไปและคิวอาร์โค้ด`) เมื่อเพิ่มอีก 7 หมวดจะล้นแน่นอน ต้องเปลี่ยนเป็น dropdown / mega-menu `"หมวดหมู่"` ที่สร้างอัตโนมัติจาก `CATEGORIES`
    3. **ตัวเลขเครื่องมือแบบ Hardcode**: `src/config/site.ts` ใส่ข้อความ `140+ เครื่องมือ` แบบตายตัว และ `postbuild-seo.mjs` ไม่มีสถิติจำนวนเครื่องมือจาก registry
    4. **Thin Content**: ตรวจพบเครื่องมือ `45` รายการ (จากรอบ 1–3) ที่ยังมี `description` แบบเทมเพลต (`"เครื่องมือออนไลน์ฟรีสำหรับ... ประมวลผลในเบราว์เซอร์ 100% ปลอดภัย ไม่เก็บข้อมูล"`) และ `seoGuide.intro` สั้นกว่า `350` ตัวอักษร
    5. **พฤติกรรม Navigation & SPA**: บน Cloudflare Workers เส้นทาง `/tools/<slug>` มี 307 trailing-slash redirect จากโฟลเดอร์ prerender (`/tools/<slug>/index.html`), ในโค้ด `ToolPage.tsx` ยังไม่มี `key={tool.slug}` บน `<Suspense>`/`<LazyToolComponent />`, ไม่มี `ErrorBoundary` รายเครื่องมือ, `ToolLayout.tsx` ไม่รีเซ็ต `openFaqIdx`/`fallbackGuide` และหน้าอื่น ๆ อย่าง `CategoryPage`/`PrivacyPage` ยังไม่เลื่อนกลับบนสุดเมื่อเปลี่ยนเส้นทาง
- ✅ ผ่าน `npm run lint`, `npm test` (60/60) และตรวจหน้าเว็บจริงด้วย `playwright-cli` เรียบร้อย

---

## แผนงานขั้น 1–8
- ✅ **ขั้น 1**: จัดเตรียม Brand Assets (`logo.png/.webp`, `logo-dark.png/.webp`, `logo-mark.png`, `favicon.ico`, `favicon-16/32/48/64.png`, `apple-touch-icon.png`, `icon-192/512.png`, `icon-maskable-512.png`, `og-image.png`) จากต้นฉบับใน `public/assets/aistudio/`, สร้าง `manifest.webmanifest`, เชื่อม Favicons/OG Image/Organization JSON-LD ใน `index.html` + `postbuild-seo.mjs`, ใส่โลโก้ Light/Dark ใน Header/Footer และทำ `"หมวดหมู่"` Mega-Menu จาก `CATEGORIES` พร้อมแก้ bug hover+click closure
- ✅ **ขั้น 2**: สร้าง `src/data/stats.ts` ยกเลิกตัวเลข hardcode ทุกจุด, อัปเดต `postbuild-seo.mjs` + test ตรวจจำนวนใน `dist/index.html`, เพิ่ม `addedAt` และป้าย `"ใหม่"` + ส่วน `"เพิ่มใหม่ล่าสุด"` บนหน้าแรก
- ✅ **ขั้น 3**: สร้าง Floating **Assistant Orb** (lazy-load, gradient teal→purple→amber, Pointer Events 1-tap/hold-drag/2-tap/3-tap, 7 เมนูครบ + Web Speech API ค้นหาด้วยเสียงภาษาไทย + คำชี้แจง Privacy, ทดสอบ Playwright Desktop + 375px Mobile แล้ว)
- ✅ **ขั้น 4**: วินิจฉัยและแก้บั๊กลิงก์ในหมวดเดียวกัน/เกี่ยวข้องสำเร็จ **สาเหตุจริง**: `ToolPage.tsx` เคยสร้าง `lazy(tool.component)` ภายใน `useMemo` และใช้ `<Suspense>` โดยไม่ใส่ `key={tool.slug}` เมื่อผู้ใช้คลิกลิงก์ไปเครื่องมืออื่นจากหน้า `/tools/:slug` เดิม React Router v7 ทำงานใน `React.startTransition` ทำให้พอ `lazy` chunk suspend แล้ว retry `useMemo` จึงสร้าง `lazy()` wrapper ใหม่ซ้ำจน transition ค้างอยู่หน้าเดิมแม้ URL จะเปลี่ยนแล้ว **การแก้ไข**: ย้าย cache `lazyToolCache` ไว้นอก component, ใส่ `key={tool.slug}` บน `ToolPageContent` + `ToolErrorBoundary` + `<Suspense>` + `<LazyToolComponent>`, รีเซ็ต state ใน `ToolLayout.tsx`, เพิ่ม `<ScrollToTop />` ใน `App.tsx`, ย้าย `"เครื่องมือในหมวดเดียวกัน"` เป็นแถบแนวนอนใต้พื้นที่เครื่องมือ (สูงสุด 8 ชิ้น + นับจำนวนที่เหลือ + ลิงก์ดูทั้งหมวด), บังคับตรวจ `relatedSlugs` ≥ 2 และไม่ซ้ำใน `validate-registry.mjs` — ทดสอบผ่าน Playwright ทั้ง dev (18 transitions + trailing slash) และ `vite preview` (0 errors)
- ✅ **ขั้น 5**: อัปเกรด `qr-code-promptpay` (อัปโหลดโลโก้กลาง PNG/JPG/WEBP/SVG, สไลด์ขนาด default 20% + เตือน >25%, สีพื้นหลัง/รูปร่างวงกลม-ขอบมน-เหลี่ยม/padding/ล็อก EC Level H อัตโนมัติ, ปุ่มลบโลโก้, ลบพื้นหลังสีทึบของโลโก้, ทดสอบสแกนจริงด้วย `jsQR`, ส่งออก PNG/SVG พร้อมโลโก้, อัปเดต `seoGuide` และทดสอบ Playwright แล้ว)
- ✅ **ขั้น 6**: สร้าง `src/utils/backgroundRemoval.ts` + `bgRemovalWorker.ts` + unit tests (`backgroundRemoval.test.ts` 6/6) และเครื่องมือใหม่ `image-background-remover` (Solid-Color flood-fill/global/eyedropper/tolerance/feather/de-fringe, Web Worker สำหรับภาพใหญ่, แปรงลบ/กู้คืน + Undo, Checkerboard & custom bg preview, PNG โปร่งใส — ปฏิเสธ `@imgly/background-removal` เนื่องจาก AGPL/non-commercial weights และทดสอบ Playwright แล้ว)
- ✅ **ขั้น 7**: แก้ไข Thin Content ครบทั้งหมด (`description` ≥ 80 ตัวอักษรและไม่ซ้ำเทมเพลตทุกตัว, `seoGuide.intro` ≥ 360 ตัวอักษร & ≥ 70 คำ, `steps` ≥ 4 ข้อทุกตัวรวม `thai-number-to-words`, `faq` ≥ 4 ข้อ, คู่มือรวม ≥ 200 คำทุกตัว) และเข้มงวดกฎตรวจจับเทมเพลต/ประโยคซ้ำข้ามเครื่องมือใน `scripts/validate-registry.mjs` (ผ่าน `npm run lint && npm run build && npm test` 70/70)
- ✅ **ขั้น 8**: เพิ่ม 7 หมวดใหม่ (`editor`, `medical`, `fitness`, `legal`, `voice`, `international`, `travel`) และสร้างเครื่องมือครบทุกรายการแบ่งเป็นรอบละ ~15 ตัว พร้อม unit tests, แหล่งอ้างอิง/วันอัปเดตใน `src/utils/rates.ts` และคำเตือนตามกฎหมาย/การแพทย์
  - ✅ รอบ 9: เพิ่ม 7 หมวดหมู่ใหม่ครบใน `categories.ts` & `ToolIcon.tsx`, ขยาย `rates.ts`, และสร้างเครื่องมือหมวด `editor` (12) + `voice` ส่วนแรก (4) รวมเป็น 157 เครื่องมือ พร้อม unit tests (`74/74`) และ `npm run lint && npm run build && npm test` ผ่านสมบูรณ์
  - ✅ รอบ 10: เพิ่มหมวด `medical` (10 เครื่องมืออ้างอิงคลินิกพร้อมป้ายคำเตือน + สูตรอ้างอิง) และ `fitness` (10 เครื่องมือคำนวณฟิตเนส/โภชนาการ + HIIT Timer) รวมเป็น 177 เครื่องมือ
  - ✅ รอบ 11: เพิ่มหมวด `legal` (12 เครื่องมือคำนวณดอกเบี้ยแพ่ง อากรแสตมป์ นับวันครบกำหนด ม.193/8 และสร้างร่างเอกสารกฎหมายพร้อมป้ายคำเตือน) รวมเป็น 189 เครื่องมือ
  - ✅ รอบ 12: เพิ่มเครื่องมือหมวด `voice` ส่วนที่เหลือ (7 ตัว: ตัด/เร่งสปีด/รวม WAV, TTS, Voice Dictation, Binaural Beats, ทดสอบไมค์ dBFS) และหมวด `international` ครบ 12 ตัว รวมเป็น 208 เครื่องมือ
  - ✅ รอบ 13: เพิ่มหมวด `travel` ครบ 12 ตัว (`thai-holidays-long-weekend-2026`, `trip-packing-checklist`, `travel-budget-group-splitter`, `airline-baggage-checker`, `ev-charging-trip-estimator`, `highway-driving-time-estimator`, `sunrise-sunset-golden-hour`, `vat-refund-tourist-calculator`, `thai-province-lookup`, `flight-jetlag-planner`, `camping-gear-weight-planner`, `hotel-stay-tax-invoice-split`) และเครื่องมือเสริมคุณภาพอีก 6 ตัว (`qr-receipt-card-maker`, `thumbnail-split-compare`, `sound-note-freq-tuner`, `typing-speed-test-thai`, `room-paint-wallpaper-calculator`, `loan-refinance-comparator`) รวมเป็น **226 เครื่องมือ** ครบ **16 หมวดหมู่**

---

## งานปรับปรุงรอบล่าสุด (ตรวจโลโก้ & สวิตช์สลับโหมดวงกลม)
- ✅ **ขั้น 1 (โลโก้ช้างในเฟืองจาก SVG ต้นฉบับ & Brand Lock)**:
  - เขียน `public/logo-mark.svg` (`SHA-256: 6f1c7ff3808e1828...`), `public/logo.svg` (`SHA-256: abfee8cd52d473b0...`), `public/logo-dark.svg` (`#141d37` → `#f1f5f9`) และ `public/favicon.svg` (พื้นขาวมุมมน rx 22% ซ้อนมาร์ก 84% ตรงกลาง)
  - สร้าง `scripts/generate-brand.mjs` (ใช้ `sharp` + `png-to-ico`) แปลง SVG เป็น `logo.png/.webp` (`1200×369`), `logo-dark.png/.webp` (`1200×369`), `logo-mark.png` (`512×512`), `favicon-16/32/48/64.png`, `favicon.ico` (16/32/48), `apple-touch-icon.png` (`180×180`), `icon-192/512.png`, `icon-maskable-512.png` และ `og-image.png` (`1200×630`) พร้อมรันอัตโนมัติใน `prebuild`
  - สร้าง `scripts/brand.lock.json` และ `scripts/check-brand.mjs` ตรวจแฮช SVG และขนาดภาพ PNG ก่อน build, ปรับสัดส่วน Header (`117×36`) / Footer (`130×40`) และเชื่อม `favicon.svg` + metadata ใน `index.html` / หน้าที่ prerender ทุกหน้า
- ✅ **ขั้น 2 (สวิตช์สลับโหมดสว่าง/มืด พร้อมแอนิเมชันวงกลม)**:
  - สร้าง `src/components/layout/ThemeSwitch.tsx` (`<button role="switch" aria-checked aria-label="โหมดสว่าง">`, ราง pill ~56×30px, พื้นที่แตะ 56×44px, ไอคอน Sun/Moon หมุน-เฟด + รายละเอียดเมฆ/ดาว) และใส่ทั้งใน Header และเมนูมือถือ
  - อัปเกรด `src/components/layout/ThemeProvider.tsx`, `src/utils/themeTransition.ts`, `src/index.css` และ `index.html`: รองรับ `document.startViewTransition` + `flushSync` อนิเมต `clip-path: circle()` ขยายออกจากจุดกดเมื่อเปิดสว่าง และหดกลับเข้าจุดกดเมื่อปิดเป็นมืด (~620ms), ส่งจุดกึ่งกลาง Orb จาก `AssistantOrb.tsx`, อัปเดต `<meta name="theme-color">`, กันกดรัว และ fallback เป็น crossfade ≤150ms / สลับทันทีเมื่อ `prefers-reduced-motion`
  - ผ่าน `npm run lint`, `npm run build` (รวม `prebuild`), `npm test` (89/89) และ Playwright ทั้งเดสก์ท็อปและมือถือ 375px ในโหมดสว่าง/มืด (0 console errors)
  - ⚠️ **ส่วนที่ต้องเช็กเองบนมือถือจริง**: ตรวจการแสดงผลโลโก้บนแถบ Address/Tab และไอคอน Add to Home Screen รวมถึงความลื่นไหลของ View Transitions บน Safari iOS และ Android Chrome จริง

