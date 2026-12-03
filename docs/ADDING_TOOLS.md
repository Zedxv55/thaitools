# คู่มือการเพิ่มเครื่องมือใหม่ (Adding New Tools)

สถาปัตยกรรมของ **ThaiTools** ถูกออกแบบให้รองรับการขยายได้ถึง 1,000+ เครื่องมือโดยไม่ต้องแก้ไข Router, หน้าแรก หรือ Layout หลัก

## 1. สร้างเครื่องมือใหม่ด้วยคำสั่งอัตโนมัติ

รันคำสั่งด้านล่างโดยระบุ `--slug` (ภาษาอังกฤษ kebab-case) และ `--category` (อ่านจาก `src/data/categories.ts` อัตโนมัติ):

```bash
npm run new-tool -- --slug=thai-id-validator --category=general --title="ตรวจสอบเลขบัตรประชาชน 13 หลัก" --title-en="Thai ID Checksum Validator" --icon="ShieldCheck"
```

สคริปต์จะสร้างให้อัตโนมัติ 3 จุด:
1. ไฟล์คอมโพเนนต์ `src/tools/<category>/<slug>/<Name>Tool.tsx`
2. ไฟล์คู่มือและคำถามที่พบบ่อย `src/data/guides/<slug>.ts` (โหลดแบบ Lazy เฉพาะหน้าเครื่องมือและตอน Prerender เพื่อไม่ให้ Bundle หน้าแรกบวม)
3. Metadata และ Lazy Import ใน `src/data/toolsRegistry.ts`

## 2. การเพิ่มหมวดหมู่ใหม่ (Single Source of Truth)

หากต้องการเพิ่มหมวดหมู่ใหม่ แก้ไขเพียงไฟล์ **`src/data/categories.ts`** จุดเดียวเท่านั้น:
- `CategoryId` type ใน TypeScript จะถูกอนุมานจาก `CATEGORIES` โดยอัตโนมัติ
- สคริปต์ `new-tool.mjs`, `validate-registry.mjs` และ `postbuild-seo.mjs` จะอ่านหมวดหมู่จาก `src/data/categories.ts` โดยตรง

## 3. กฎสถาปัตยกรรมที่ต้องปฏิบัติตาม

1. **Client-Side 100%**: ห้ามส่งไฟล์หรือข้อมูลผู้ใช้ไปยังเซิร์ฟเวอร์ภายนอก
2. **ห้าม import ข้ามเครื่องมือ**: โค้ดของเครื่องมือ A ต้องไม่อิมพอร์ตไฟล์จากเครื่องมือ B หากมี Logic ที่ใช้ร่วมกันให้แยกไว้ใน `src/utils/`
3. **ใช้ Shared Components เสมอ**: ใช้ `ToolLayout`, `FileDropzone`, `CopyButton`, `DownloadButton`, `ResultBox`, `BeforeAfterSize`, `ErrorBox` จาก `src/components/shared`
4. **Dynamic Import สำหรับไลบรารีหนัก**: หากใช้ไลบรารีขนาดใหญ่ให้โหลดด้วย `await import('...')` ภายในฟังก์ชันหรือ `useEffect` เท่านั้น
5. **แยก Pure Logic + Unit Test**: แยกสูตรคำนวณ/Parser ไว้ใน `src/utils/*.ts` และเขียนเทสต์ด้วย `node:test` ใน `src/utils/*.test.ts`

## 4. เช็กลิสต์คุณภาพก่อน Build (AdSense & SEO Quality Gate)

ก่อน Deploy ให้รัน `npm run validate-registry` และ `npm run build` ระบบจะตรวจอัตโนมัติ:
- `slug` และ `id` ไม่ซ้ำกัน และไม่มี `seoGuide` ปะปนใน `toolsRegistry.ts`
- มีไฟล์ `src/data/guides/<slug>.ts` พร้อมเนื้อหาเฉพาะตัว (ห้ามก๊อปปี้ซ้ำข้ามเครื่องมือ) รวมความยาว **อย่างน้อย 150 คำ**
- `steps` มีอย่างน้อย **3 ขั้นตอน**, `tips` อย่างน้อย **2 ข้อ**, และ `faq` อย่างน้อย **4 ข้อ**
- `relatedSlugs` อ้างอิงถึง `slug` ที่มีอยู่จริงเท่านั้น
- ทุก Component มี `export default` และ TypeScript (`npm run lint`) ผ่าน 0 error
- ตั้งค่า `VITE_SITE_URL` ก่อนรัน `npm run build` เพื่อสร้าง `canonical`, `sitemap.xml` และ `robots.txt` ด้วยโดเมนจริง
