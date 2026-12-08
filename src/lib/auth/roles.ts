import type { UserRole } from "@/lib/supabase/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  TECH: "ช่าง",
  INSPECTOR: "ตรวจสอบ",
  INV: "INV",
  SUPERVISOR: "หัวหน้า",
  ADMIN: "ผู้ดูแลระบบ",
};

export const ALL_ROLES: UserRole[] = ["TECH", "INSPECTOR", "INV", "SUPERVISOR", "ADMIN"];

export function hasRole(roles: UserRole[] | null | undefined, role: UserRole): boolean {
  return !!roles?.includes(role);
}
