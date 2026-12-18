"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { UserRole } from "@/lib/supabase/types";
import { ROLE_LABELS, ROLE_COLORS, REQUESTER_COLOR } from "@/lib/auth/roles";

export type AdminUserRow = {
  id: string;
  username: string;
  display_name: string;
  position: string | null;
  roles: UserRole[];
};

type RoleTag = UserRole | "REQUESTER";

const TAG_ORDER: RoleTag[] = ["ADMIN", "SUPERVISOR", "INSPECTOR", "INV", "TECH", "REQUESTER"];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0].slice(0, 1) + parts[1].slice(0, 1);
}

function tagsOf(u: AdminUserRow): RoleTag[] {
  return u.roles.length > 0 ? u.roles : ["REQUESTER"];
}

function tagLabel(tag: RoleTag): string {
  return tag === "REQUESTER" ? "ผู้เบิก" : ROLE_LABELS[tag];
}

function tagColor(tag: RoleTag): string {
  return tag === "REQUESTER" ? REQUESTER_COLOR : ROLE_COLORS[tag];
}

export function UserTable({ users }: { users: AdminUserRow[] }) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<RoleTag | "all">("all");

  const tagCounts = useMemo(() => {
    const counts = new Map<RoleTag, number>();
    for (const u of users) {
      for (const tag of tagsOf(u)) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }
    return counts;
  }, [users]);

  const orderedTags = TAG_ORDER.filter((t) => tagCounts.has(t));

  const q = query.trim().toLowerCase();
  const filtered = users
    .filter((u) => {
      if (activeTag !== "all" && !tagsOf(u).includes(activeTag)) return false;
      if (!q) return true;
      const hay = `${u.display_name} ${u.username} ${u.position ?? ""} ${tagsOf(u).map(tagLabel).join(" ")}`.toLowerCase();
      return hay.includes(q);
    })
    .sort((a, b) => {
      const rankA = TAG_ORDER.indexOf(tagsOf(a)[0]);
      const rankB = TAG_ORDER.indexOf(tagsOf(b)[0]);
      if (rankA !== rankB) return rankA - rankB;
      return a.display_name.localeCompare(b.display_name, "th");
    });

  return (
    <div>
      <div className="search-box">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ค้นหาชื่อ, username หรือตำแหน่ง"
        />
        {query && (
          <button type="button" className="clear" onClick={() => setQuery("")}>
            &times;
          </button>
        )}
      </div>

      <div className="filter-row">
        <button
          type="button"
          className={`filter-chip ${activeTag === "all" ? "active" : ""}`}
          onClick={() => setActiveTag("all")}
        >
          ทั้งหมด <span className="n">{users.length}</span>
        </button>
        {orderedTags.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`filter-chip ${activeTag === tag ? "active" : ""}`}
            onClick={() => setActiveTag(tag)}
          >
            <span className="role-dot" style={{ background: tagColor(tag) }} />
            {tagLabel(tag)} <span className="n">{tagCounts.get(tag)}</span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="job-table">
            <thead>
              <tr>
                <th>ชื่อ-นามสกุล</th>
                <th>ตำแหน่ง</th>
                <th>บทบาท</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr className="empty-row">
                  <td colSpan={3}>
                    {query ? `ไม่พบผู้ใช้ที่ตรงกับ "${query}"` : "ไม่มีผู้ใช้ในบทบาทนี้"}
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const tags = tagsOf(u);
                  const avatarColor = tagColor(tags[0]);
                  return (
                    <tr key={u.id} className="job-row">
                      <td>
                        <Link href={`/admin/users/${u.id}`} className="who">
                          <div className="who-avatar" style={{ background: avatarColor }}>
                            {initials(u.display_name)}
                          </div>
                          <div className="who-text">
                            <div className="who-name">{u.display_name}</div>
                            <span className="handle">
                              <span className="at">@</span>
                              {u.username}
                            </span>
                          </div>
                        </Link>
                      </td>
                      <td className="job-meta">{u.position ?? "-"}</td>
                      <td>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="role-pill"
                              style={{ background: `${tagColor(tag)}1a`, color: tagColor(tag) }}
                            >
                              <span className="role-dot" style={{ background: tagColor(tag) }} />
                              {tagLabel(tag)}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
