"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { UserRole } from "@/lib/supabase/types";
import { ROLE_LABELS, hasRole } from "@/lib/auth/roles";
import { signOut } from "@/app/(app)/actions";

type Profile = {
  display_name: string;
  position: string | null;
  roles: UserRole[];
} | null;

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0].slice(0, 1) + parts[1].slice(0, 1);
}

// ใช้เป็นโครงหน้าหลักของทุกหน้าในระบบ ทุกบทบาท (ดู app-shell.tsx)
export function PortalSidebarShell({ profile, children }: { profile: Profile; children: ReactNode }) {
  const pathname = usePathname();
  const roles = profile?.roles ?? [];
  const isActive = (href: string) =>
    href === "/home" || href === "/tickets" ? pathname === href : pathname.startsWith(href);

  const roleTitle = roles.length > 0 ? roles.map((r) => ROLE_LABELS[r]).join(", ") : "ผู้เบิก";
  const [menuOpen, setMenuOpen] = useState(false);
  const close = () => setMenuOpen(false);

  return (
    <div className="portal-sidebar-shell">
      <aside className={`portal-sidebar ${menuOpen ? "open" : ""}`}>
        <Link href="/home" className="portal-sb-brand">
          <div className="brand-mark" style={{ width: 34, height: 34, borderRadius: 9, fontSize: 14 }}>
            อต
          </div>
          <div>
            <div style={{ fontSize: 14.5, fontWeight: 700 }}>ระบบแจ้งซ่อม</div>
            <div style={{ fontSize: 11, color: "var(--text-muted)" }}>โรงพยาบาลอุตรดิตถ์</div>
          </div>
        </Link>

        <nav className="portal-sb-nav">
          <Link href="/home" onClick={close} className={`portal-sb-link ${isActive("/home") ? "active" : ""}`}>
            หน้าหลัก
          </Link>
          <Link href="/tickets/new" onClick={close} className={`portal-sb-link ${isActive("/tickets/new") ? "active" : ""}`}>
            แจ้งซ่อม
          </Link>
          {roles.length > 0 && (
            <Link href="/tickets" onClick={close} className={`portal-sb-link ${isActive("/tickets") ? "active" : ""}`}>
              รายการแจ้งซ่อม
            </Link>
          )}
          {roles.length > 0 && (
            <Link href="/tasks" onClick={close} className={`portal-sb-link ${isActive("/tasks") ? "active" : ""}`}>
              งานที่รอฉัน
            </Link>
          )}
          <Link href="/my-tickets" onClick={close} className={`portal-sb-link ${isActive("/my-tickets") ? "active" : ""}`}>
            งานที่ฉันแจ้ง
          </Link>
          {(hasRole(roles, "ADMIN") || hasRole(roles, "SUPERVISOR")) && (
            <Link href="/reports" onClick={close} className={`portal-sb-link ${isActive("/reports") ? "active" : ""}`}>
              รายงาน Excel
            </Link>
          )}
          {(hasRole(roles, "ADMIN") || hasRole(roles, "INV")) && (
            <Link href="/admin/parts" onClick={close} className={`portal-sb-link ${isActive("/admin/parts") ? "active" : ""}`}>
              รายการอะไหล่
            </Link>
          )}
          {hasRole(roles, "ADMIN") && (
            <Link href="/admin/users" onClick={close} className={`portal-sb-link ${isActive("/admin/users") ? "active" : ""}`}>
              จัดการผู้ใช้
            </Link>
          )}
        </nav>

        <form action={signOut} className="portal-sb-signout">
          <button type="submit" className="portal-sb-link">
            ออกจากระบบ
          </button>
        </form>
      </aside>

      {menuOpen && <div className="portal-sb-backdrop" onClick={close} />}

      <div className="portal-sidebar-content">
        <div className="portal-sb-header">
          <button
            type="button"
            className="portal-sb-toggle"
            aria-label={menuOpen ? "ปิดเมนู" : "เปิดเมนู"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
          <div style={{ flex: 1 }} />
          <div className="portal-avatar" title={profile ? `${profile.display_name} (${roleTitle})` : ""}>
            {profile ? initials(profile.display_name) : "?"}
          </div>
        </div>
        <main className="portal-sidebar-main">{children}</main>
      </div>
    </div>
  );
}
