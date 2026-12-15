"use client";

import type { ReactNode } from "react";
import type { UserRole } from "@/lib/supabase/types";
import { PortalSidebarShell } from "./portal-sidebar-shell";

type Profile = {
  display_name: string;
  position: string | null;
  roles: UserRole[];
} | null;

// ใช้ sidebar เดียวกันทุกหน้าในระบบ (ทุกบทบาท) เพื่อให้การนำทางสอดคล้องกันทั้งแอป
export function AppShell({ profile, children }: { profile: Profile; children: ReactNode }) {
  return <PortalSidebarShell profile={profile}>{children}</PortalSidebarShell>;
}
