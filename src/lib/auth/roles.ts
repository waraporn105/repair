import type { UserRole } from "@/lib/supabase/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  TECH: "ช่าง",
  INSPECTOR: "ตรวจสอบ",
  INV: "INV",
  SUPERVISOR: "หัวหน้า",
  ADMIN: "ผู้ดูแลระบบ",
};

export const ALL_ROLES: UserRole[] = ["TECH", "INSPECTOR", "INV", "SUPERVISOR", "ADMIN"];

export const ROLE_COLORS: Record<UserRole, string> = {
  TECH: "#0f7a6c",
  INSPECTOR: "#c17a1f",
  INV: "#7a4fc9",
  SUPERVISOR: "#1a7a45",
  ADMIN: "#5c6b68",
};

// ผู้ใช้ที่ไม่มีบทบาทใดเลย (roles ว่าง) = ผู้เบิกทั่วไป ไม่ใช่ enum role จริง
export const REQUESTER_COLOR = "#8a5fd6";

export function hasRole(roles: UserRole[] | null | undefined, role: UserRole): boolean {
  return !!roles?.includes(role);
}
