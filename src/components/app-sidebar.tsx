"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/lib/supabase/types";
import { ROLE_LABELS, hasRole } from "@/lib/auth/roles";
import { signOut } from "@/app/(app)/actions";

const ROLE_COLORS: Record<UserRole, string> = {
  TECH: "#0f7a6c",
  INSPECTOR: "#c17a1f",
  INV: "#7a4fc9",
  SUPERVISOR: "#1a7a45",
  ADMIN: "#2a5fa5",
};

type Profile = {
  display_name: string;
  position: string | null;
  roles: UserRole[];
} | null;

export function AppSidebar({ profile }: { profile: Profile }) {
  const pathname = usePathname();
  const roles = profile?.roles ?? [];
  const isActive = (href: string) => (href === "/home" ? pathname === "/home" : pathname.startsWith(href));

  return (
    <aside className="sidebar">
      <Link href="/home" className="brand" style={{ textDecoration: "none" }}>
        <div className="brand-mark">อต</div>
        <div className="brand-text">
          <h1>ระบบแจ้งซ่อม</h1>
          <p>โรงพยาบาลอุตรดิตถ์ · งานซ่อมบำรุง</p>
        </div>
      </Link>

      <div className="role-block">
        <div className="section-label">บทบาทของฉัน</div>
        <div className="role-list">
          {roles.length === 0 ? (
            <div className="role-pill-row">
              <span className="role-dot" style={{ background: "#8a5fd6" }} />
              ผู้เบิก
            </div>
          ) : (
            roles.map((r) => (
              <div key={r} className="role-pill-row">
                <span className="role-dot" style={{ background: ROLE_COLORS[r] }} />
                {ROLE_LABELS[r]}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="role-block">
        <div className="section-label">เมนู</div>
        <nav className="nav-list">
          <Link href="/tickets/new" className={`nav-link ${isActive("/tickets/new") ? "active" : ""}`}>
            <span className="ic">&#43;</span>แจ้งซ่อม
          </Link>
          <Link href="/tasks" className={`nav-link ${isActive("/tasks") ? "active" : ""}`}>
            <span className="ic">&#9776;</span>งานที่รอฉัน
          </Link>
          <Link href="/my-tickets" className={`nav-link ${isActive("/my-tickets") ? "active" : ""}`}>
            <span className="ic">&#128196;</span>งานที่ฉันแจ้ง
          </Link>
          {(hasRole(roles, "ADMIN") || hasRole(roles, "SUPERVISOR")) && (
            <Link href="/reports" className={`nav-link ${isActive("/reports") ? "active" : ""}`}>
              <span className="ic">&#128202;</span>รายงาน Excel
            </Link>
          )}
          {hasRole(roles, "ADMIN") && (
            <Link href="/admin/users" className={`nav-link ${isActive("/admin/users") ? "active" : ""}`}>
              <span className="ic">&#128100;</span>จัดการผู้ใช้
            </Link>
          )}
        </nav>
      </div>

      <div className="sidebar-foot">
        {profile && (
          <div>
            <div style={{ fontWeight: 600, color: "var(--text)" }}>{profile.display_name}</div>
            {profile.position && <div>{profile.position}</div>}
          </div>
        )}
        <form action={signOut}>
          <button type="submit" className="btn btn-ghost btn-sm" style={{ padding: "4px 0", color: "var(--accent)" }}>
            ออกจากระบบ
          </button>
        </form>
      </div>
    </aside>
  );
}
