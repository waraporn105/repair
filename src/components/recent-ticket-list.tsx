"use client";

import Link from "next/link";
import { useState } from "react";
import { REPORTER_STEP_META } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import type { TicketStep } from "@/lib/supabase/types";

type TicketRow = {
  id: string;
  ticket_no: string;
  equipment_name: string;
  current_step: TicketStep;
  created_at: string;
  reject_reason: string | null;
};

type FilterKey = "ALL" | "PENDING" | "IN_PROGRESS" | "CLOSED";

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: "ALL", label: "ทั้งหมด" },
  { key: "PENDING", label: "รอดำเนินการ" },
  { key: "IN_PROGRESS", label: "กำลังดำเนินการ" },
  { key: "CLOSED", label: "เสร็จสิ้นแล้ว" },
];

function matchesFilter(t: TicketRow, filter: FilterKey): boolean {
  if (filter === "ALL") return true;
  if (filter === "PENDING") return t.current_step === "AWAITING_TECH";
  if (filter === "CLOSED") return t.current_step === "CLOSED";
  return t.current_step !== "AWAITING_TECH" && t.current_step !== "CLOSED";
}

export function RecentTicketList({ tickets }: { tickets: TicketRow[] }) {
  const [filter, setFilter] = useState<FilterKey>("ALL");
  const filtered = tickets.filter((t) => matchesFilter(t, filter)).slice(0, 8);

  return (
    <div>
      <div className="filter-row">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            className={`filter-chip ${filter === f.key ? "active" : ""}`}
            onClick={() => setFilter(f.key)}
          >
            {f.label} <span className="n">{tickets.filter((t) => matchesFilter(t, f.key)).length}</span>
          </button>
        ))}
      </div>

      <div className="portal-ticket-list">
        {filtered.length === 0 ? (
          <div className="empty">ไม่มีงานในสถานะนี้</div>
        ) : (
          filtered.map((t) => {
            const meta = REPORTER_STEP_META[t.current_step];
            return (
              <Link key={t.id} href={`/tickets/${t.id}`} className="portal-ticket">
                <div className="portal-ticket-top">
                  <div>
                    <div className="portal-ticket-eq">{t.equipment_name}</div>
                    <div className="portal-ticket-meta">
                      {t.ticket_no} · แจ้งเมื่อ {formatThaiDate(t.created_at)}
                    </div>
                  </div>
                  <span className={`pill ${meta.pillClass}`}>{meta.label}</span>
                </div>

                {t.reject_reason && (
                  <div className="portal-ticket-reject">
                    ถูกตีกลับให้ช่างแก้ไข: {t.reject_reason}
                  </div>
                )}

                <div className="track">
                  <div className="bar">
                    <i style={{ transform: `scaleX(${meta.track})` }} />
                  </div>
                  <div className="lbl">{meta.label}</div>
                </div>
                <div className="portal-ticket-cta">
                  ดูรายละเอียดและติดตามความคืบหน้า
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
