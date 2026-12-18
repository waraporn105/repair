import type { AttachmentKind, EquipmentCategory, TicketPath, TicketStep, UserRole } from "@/lib/supabase/types";

// รายชื่อหน่วยงานของ รพ. ที่เลือกได้ตอนแจ้งซ่อม — แก้/เพิ่ม/ลบชื่อในนี้ได้โดยตรง ไม่ต้องแตะไฟล์อื่น
export const DEPARTMENTS: string[] = [
  "อายุรกรรม",
  "ศัลยกรรม",
  "กุมารเวชกรรม",
  "สูติ-นรีเวชกรรม",
  "ออร์โธปิดิกส์",
  "ผู้ป่วยนอก (OPD)",
  "ผู้ป่วยอุบัติเหตุ-ฉุกเฉิน (ER)",
  "ห้องผ่าตัด",
  "ICU",
  "เภสัชกรรม",
  "รังสีวิทยา",
  "ห้องปฏิบัติการ (LAB)",
  "ทันตกรรม",
  "กายภาพบำบัด",
  "การเงิน",
  "พัสดุ",
  "ธุรการ/สารบรรณ",
  "งานซ่อมบำรุง",
  "งานเทคโนโลยีสารสนเทศ (IT)",
];

export const EQUIPMENT_CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  COMPUTER: "คอมพิวเตอร์ / โน้ตบุ๊ก",
  PRINTER: "เครื่องพิมพ์ / สแกนเนอร์",
  NETWORK: "เครือข่าย / อินเทอร์เน็ต",
  SOFTWARE: "ซอฟต์แวร์ / บัญชีผู้ใช้",
  OTHER: "อื่น ๆ (IT)",
};

export const PATH_LABELS: Record<TicketPath, string> = {
  SELF_REPAIR: "ช่าง ร.พ. ดำเนินการได้",
  SELF_REPAIR_PARTS: "ช่าง ร.พ. ดำเนินการได้ (เบิกอะไหล่)",
  VENDOR: "แจ้งห้าง/ร้าน/บริษัท",
  UNREPAIRABLE: "ซ่อมไม่ได้/ส่งคืนพัสดุ",
};

export const PATH_META: Record<TicketPath, { letter: string; color: string; desc: string }> = {
  SELF_REPAIR: { letter: "ก", color: "#0f7a6c", desc: "ช่างซ่อมเอง ไม่ใช้อะไหล่" },
  SELF_REPAIR_PARTS: { letter: "ข", color: "#2a5fa5", desc: "ช่างซ่อมเอง เลือกอะไหล่และจำนวนที่ต้องเบิก" },
  VENDOR: { letter: "ค", color: "#9a6400", desc: "ให้บริษัทภายนอกซ่อม ต้องติดตามผลหลังปิดงาน" },
  UNREPAIRABLE: { letter: "ง", color: "#b23a3a", desc: "ส่งคืนพัสดุ แนบเอกสารประกอบ 3 อย่าง" },
};

export const STEP_LABELS: Record<TicketStep, string> = {
  AWAITING_TECH: "รอช่างตรวจเครื่อง",
  AWAITING_INSPECTOR: "รอตรวจสอบ",
  AWAITING_INV: "รอ INV",
  AWAITING_SUPERVISOR: "รอหัวหน้าอนุมัติ",
  AWAITING_VENDOR_SHIP: "รอส่งเครื่องให้ห้าง",
  AWAITING_VENDOR_RESULT: "รอผลจากห้าง",
  AWAITING_INV_VENDOR_DOCS: "รอ INV แนบเอกสารห้าง",
  CLOSED: "ปิดงานแล้ว",
};

export const ATTACHMENT_KIND_LABELS: Record<AttachmentKind, string> = {
  QUOTE: "ใบเสนอราคา",
  SPEC: "สเปค",
  REPORT: "รายงาน",
  VENDOR_DOC: "เอกสารห้าง",
  PHOTO: "รูปภาพ",
};

// ใครคือคนที่ "ต้องทำ" ในแต่ละขั้น — ใช้กรองหน้า "งานที่รอฉัน" และเลือกฟอร์มที่ต้องโชว์
const STEP_ROLES: Record<TicketStep, UserRole[]> = {
  AWAITING_TECH: ["TECH"],
  AWAITING_INSPECTOR: ["INSPECTOR"],
  AWAITING_INV: ["INV"],
  AWAITING_SUPERVISOR: ["SUPERVISOR"],
  AWAITING_VENDOR_SHIP: ["TECH"],
  AWAITING_VENDOR_RESULT: ["TECH"],
  AWAITING_INV_VENDOR_DOCS: ["INV"],
  CLOSED: [],
};

// ขั้นที่ตีกลับได้ → ป้ายชื่อบทบาทผู้ตีกลับ ใช้โชว์ในแบนเนอร์ "ถูกตีกลับโดย..."
export const REJECTOR_LABELS: Partial<Record<TicketStep, string>> = {
  AWAITING_INSPECTOR: "ผู้ตรวจสอบ",
  AWAITING_INV: "INV",
  AWAITING_SUPERVISOR: "หัวหน้า",
};

export function stepsForRoles(roles: UserRole[]): TicketStep[] {
  return (Object.keys(STEP_ROLES) as TicketStep[]).filter((step) =>
    STEP_ROLES[step].some((r) => roles.includes(r)),
  );
}

// สีสถานะกลาง — ใช้กฎเดียวทั้งระบบ: "review" เฉพาะขั้นที่เป็นจุดอนุมัติ/ไม่อนุมัติจริง ๆ
// (ตรวจสอบ, หัวหน้าอนุมัติ) ส่วนขั้นอื่นที่กำลังดำเนินการอยู่ถือเป็น "active" ทั้งหมด
// เพื่อให้ใบงานเดียวกันได้สีเดียวกันไม่ว่าจะดูจากหน้าไหน (ตาราง, รายละเอียด, แดชบอร์ดช่าง)
export const STEP_STATUS_CLASS: Record<TicketStep, string> = {
  AWAITING_TECH: "pill-status-active",
  AWAITING_INSPECTOR: "pill-status-review",
  AWAITING_INV: "pill-status-active",
  AWAITING_SUPERVISOR: "pill-status-review",
  AWAITING_VENDOR_SHIP: "pill-status-active",
  AWAITING_VENDOR_RESULT: "pill-status-active",
  AWAITING_INV_VENDOR_DOCS: "pill-status-active",
  CLOSED: "pill-status-done",
};
export const REJECTED_STATUS_CLASS = "pill-status-rejected";

// สถานะแบบภาษาชาวบ้าน สำหรับผู้แจ้งซ่อมทั่วไปดูในหน้า portal (ไม่ใช่ศัพท์ workflow ภายใน)
export const REPORTER_STEP_META: Record<TicketStep, { label: string; pillClass: string }> = {
  AWAITING_TECH: { label: "รอช่างตรวจสอบ", pillClass: STEP_STATUS_CLASS.AWAITING_TECH },
  AWAITING_INSPECTOR: { label: "รอตรวจสอบ", pillClass: STEP_STATUS_CLASS.AWAITING_INSPECTOR },
  AWAITING_INV: { label: "รอเบิกอะไหล่", pillClass: STEP_STATUS_CLASS.AWAITING_INV },
  AWAITING_SUPERVISOR: { label: "รอหัวหน้าอนุมัติ", pillClass: STEP_STATUS_CLASS.AWAITING_SUPERVISOR },
  AWAITING_VENDOR_SHIP: { label: "เตรียมส่งห้าง/ร้าน", pillClass: STEP_STATUS_CLASS.AWAITING_VENDOR_SHIP },
  AWAITING_VENDOR_RESULT: { label: "ส่งซ่อมภายนอก รอผล", pillClass: STEP_STATUS_CLASS.AWAITING_VENDOR_RESULT },
  AWAITING_INV_VENDOR_DOCS: { label: "รอสรุปเอกสาร", pillClass: STEP_STATUS_CLASS.AWAITING_INV_VENDOR_DOCS },
  CLOSED: { label: "เสร็จสิ้นแล้ว", pillClass: STEP_STATUS_CLASS.CLOSED },
};
