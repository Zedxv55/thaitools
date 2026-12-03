# คู่มือการเพิ่มเครื่องมือใหม่ (Adding New Tools)

สถาปัตยกรรมของ **ThaiTools** ถูกออกแบบให้รองรับการขยายได้ถึง 1,000+ เครื่องมือโดยไม่ต้องแก้ไข Router, หน้าแรก หรือ Layout หลัก

## 1. สร้างเครื่องมือใหม่ด้วยคำสั่งอัตโนมัติ

รันคำสั่งด้านล่างโดยระบุ `--slug` (ภาษาอังกฤษ kebab-case) และ `--category` (`image` | `pdf` | `text` | `calculator` | `general`):

```bash
npm run new-tool -- --slug=thai-id-validator --category=general --title="ตรวจสอบเลขบัตรประชาชน 13 หลัก" --title-en="Thai ID Checksum Validator" --icon="ShieldCheck"
```

สคริปต์จะสร้าง:
1. โฟลเดอร์และไฟล์คอมโพเนนต์ `src/tools/<category>/<slug>/<Name>Tool.tsx`
2. Metadata และ Lazy Import ใน `src/data/toolsRegistry.ts`

## 2. กฎสถาปัตยกรรมที่ต้องปฏิบัติตาม

1. **Client-Side 100%**: ห้ามส่งไฟล์หรือข้อมูลผู้ใช้ไปยังเซิร์ฟเวอร์ภายนอก
2. **ห้าม import ข้ามเครื่องมือ**: โค้ดของเครื่องมือ A ต้องไม่อิมพอร์ตไฟล์จากเครื่องมือ B หากมี Logic ที่ใช้ร่วมกันให้แยกไว้ใน `src/utils/`
3. **ใช้ Shared Components เสมอ**: ใช้ `ToolLayout`, `FileDropzone`, `CopyButton`, `DownloadButton`, `ResultBox`, `BeforeAfterSize`, `ErrorBox` จาก `src/components/shared`
4. **Dynamic Import สำหรับไลบรารีหนัก**: หากใช้ไลบรารีขนาดใหญ่ให้โหลดด้วย `await import('...')` ภายในฟังก์ชันหรือ `useEffect` เท่านั้น
5. **เขียน Pure Logic + Unit Test**: แยกสูตรคำนวณ/Parser ไว้ใน `src/utils/*.ts` และเขียนเทสต์ด้วย `node:test` ใน `src/utils/*.test.ts`

## 3. เช็กลิสต์คุณภาพก่อน Build (AdSense & SEO Quality Gate)

ก่อน Deploy ให้รัน `npm run validate-registry` และ `npm run build` ระบบจะตรวจอัตโนมัติ:
- `slug` และ `id` ไม่ซ้ำกัน
- `seoGuide` มีเนื้อหาเฉพาะตัว (ห้ามก๊อปปี้ซ้ำข้ามเครื่องมือ) รวมความยาว **อย่างน้อย 150 คำ**
- `seoGuide.steps` มีอย่างน้อย **3 ขั้นตอน**, `tips` อย่างน้อย **2 ข้อ**, และ `faq` อย่างน้อย **4 ข้อ**
- `relatedSlugs` อ้างอิงถึง `slug` ที่มีอยู่จริงเท่านั้น
- ทุก Component มี `export default` และ TypeScript (`npm run lint`) ผ่าน 0 error
