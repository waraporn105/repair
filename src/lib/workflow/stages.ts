import type { TicketPath, TicketStep } from "@/lib/supabase/types";

export type StageStatus = "done" | "current" | "skip" | "pending";

export type Stage = { key: string; label: string; status: StageStatus };

const MAIN_ORDER: TicketStep[] = [
  "AWAITING_TECH",
  "AWAITING_INSPECTOR",
  "AWAITING_INV",
  "AWAITING_SUPERVISOR",
];

const VENDOR_ORDER: TicketStep[] = [
  "AWAITING_VENDOR_SHIP",
  "AWAITING_VENDOR_RESULT",
  "AWAITING_INV_VENDOR_DOCS",
];

const ALL_ORDER = [...MAIN_ORDER, ...VENDOR_ORDER];

function statusFor(currentStep: TicketStep, target: TicketStep): StageStatus {
  if (currentStep === "CLOSED") return "done";
  if (currentStep === target) return "current";
  const currentIdx = ALL_ORDER.indexOf(currentStep);
  const targetIdx = ALL_ORDER.indexOf(target);
  if (currentIdx === -1 || targetIdx === -1) return "pending";
  return targetIdx < currentIdx ? "done" : "pending";
}

// สร้างรายการขั้นตอนทั้งหมดของใบงานหนึ่งใบ ตาม current_step และ path ที่ช่างเลือก
// ใช้แสดงเป็น stepper บนหน้ารายละเอียดใบงาน ให้เห็นว่าผ่านอะไรมาแล้ว ข้ามอะไร และรออะไรอยู่
export function getWorkflowStages(step: TicketStep, path: TicketPath | null): Stage[] {
  const requiresInv = path === "SELF_REPAIR_PARTS" || path === "UNREPAIRABLE";
  const isVendor = path === "VENDOR";

  const stages: Stage[] = [
    { key: "REQUEST", label: "แจ้งซ่อม", status: "done" },
    { key: "TECH", label: "ตรวจเครื่อง", status: statusFor(step, "AWAITING_TECH") },
    { key: "INSPECTOR", label: "ตรวจสอบ", status: statusFor(step, "AWAITING_INSPECTOR") },
    {
      key: "INV",
      label: "INV",
      status: requiresInv ? statusFor(step, "AWAITING_INV") : path ? "skip" : "pending",
    },
    { key: "SUPERVISOR", label: "หัวหน้า", status: statusFor(step, "AWAITING_SUPERVISOR") },
  ];

  if (isVendor) {
    const vendorCurrent =
      step === "AWAITING_VENDOR_SHIP" || step === "AWAITING_VENDOR_RESULT" || step === "AWAITING_INV_VENDOR_DOCS";
    stages.push({
      key: "VENDOR_TRACK",
      label: "ติดตามห้าง",
      status: step === "CLOSED" ? "done" : vendorCurrent ? "current" : "pending",
    });
  }

  stages.push({
    key: "DONE",
    label: "ปิดงาน",
    status: step === "CLOSED" ? "done" : "pending",
  });

  return stages;
}
