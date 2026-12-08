import "server-only";
import path from "node:path";
import { Font } from "@react-pdf/renderer";

export const THAI_FONT_FAMILY = "NotoSansThai";

let registered = false;

// @react-pdf/renderer ต้องลงทะเบียนฟอนต์ก่อน render ทุกครั้ง — ฟอนต์ default ไม่รองรับภาษาไทย
export function registerThaiFont() {
  if (registered) return;
  registered = true;

  Font.register({
    family: THAI_FONT_FAMILY,
    fonts: [
      { src: path.join(process.cwd(), "public/fonts/NotoSansThai-Regular.ttf"), fontWeight: "normal" },
      { src: path.join(process.cwd(), "public/fonts/NotoSansThai-Bold.ttf"), fontWeight: "bold" },
    ],
  });

  // react-pdf ใช้ Yoga layout ซึ่งไม่ตัดคำภาษาไทย (ไม่มีช่องว่างระหว่างคำ) — ปิดการ hyphenate แทน
  Font.registerHyphenationCallback((word) => [word]);
}
