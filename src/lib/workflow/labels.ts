import type { AttachmentKind, TicketPath, TicketStep, UserRole } from "@/lib/supabase/types";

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

export function stepsForRoles(roles: UserRole[]): TicketStep[] {
  return (Object.keys(STEP_ROLES) as TicketStep[]).filter((step) =>
    STEP_ROLES[step].some((r) => roles.includes(r)),
  );
}
