"use client";

import Link from "next/link";
import { Fragment, useState } from "react";
import { REPORTER_STEP_META } from "@/lib/workflow/labels";
import { getWorkflowStages } from "@/lib/workflow/stages";
import { formatThaiDate } from "@/lib/workflow/date";
import type { TicketPath, TicketStep } from "@/lib/supabase/types";

type TicketRow = {
  id: string;
  ticket_no: string;
  equipment_name: string;
  current_step: TicketStep;
  path: TicketPath | null;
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
            const stages = getWorkflowStages(t.current_step, t.path).filter((s) => s.status !== "skip");
            const isClosed = t.current_step === "CLOSED";
            const currentIndex = isClosed ? stages.length - 1 : stages.findIndex((s) => s.status === "current");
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

                <div className="step-dots">
                  {stages.map((s, i) => (
                    <Fragment key={s.key}>
                      {i > 0 && <span className={`seg ${i <= currentIndex ? "done" : ""}`} />}
                      <span
                        className={`pt ${i < currentIndex || isClosed ? "done" : i === currentIndex ? "current" : ""}`}
                      />
                    </Fragment>
                  ))}
                  <span className="lbl">
                    ขั้น {currentIndex + 1} จาก {stages.length}
                  </span>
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
