import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

export const THAI_FONT_FAMILY = "NotoSansThai";

Font.register({
  family: THAI_FONT_FAMILY,
  fonts: [
    { src: path.join(process.cwd(), "public/fonts/NotoSansThai-Regular.ttf"), fontWeight: "normal" },
    { src: path.join(process.cwd(), "public/fonts/NotoSansThai-Bold.ttf"), fontWeight: "bold" },
  ],
});

// react-pdf ใช้ Yoga layout ซึ่งไม่ตัดคำภาษาไทย (ไม่มีช่องว่างระหว่างคำ) — ปิดการ hyphenate แทน
Font.registerHyphenationCallback((word) => [word]);

// @react-pdf/renderer แคชข้อมูลฟอนต์ที่ decode แล้วไว้ตลอดอายุโปรเซส (FontSource.loadResultPromise)
// สร้าง PDF ใบที่สองขึ้นไปในโปรเซสเดียวกัน (เช่น next dev ที่ไม่ restart) จะทำให้ตัวอักษรไทย
// (สระ/วรรณยุกต์ประกอบ) เพี้ยน ต้องล้าง cache ของ FontSource ของเราเองก่อน render ทุกครั้ง
// ห้ามใช้ Font.clear()/Font.reset(): clear() ลบฟอนต์มาตรฐาน Helvetica ที่ react-pdf ใช้ภายในไปด้วย
// ส่วน reset() ไม่ล้าง loadResultPromise ทำให้ฟอนต์ไม่ถูก decode ใหม่จริง
export function registerThaiFont() {
  const family = Font.getRegisteredFonts()[THAI_FONT_FAMILY];
  for (const source of family?.sources ?? []) {
    source.data = null;
    source.loadResultPromise = null;
  }
}
