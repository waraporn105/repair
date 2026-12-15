import Link from "next/link";
import { STEP_LABELS, STEP_STATUS_CLASS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import type { TicketStep } from "@/lib/supabase/types";

type TicketRow = {
  id: string;
  ticket_no: string;
  equipment_name: string;
  department: string;
  created_at: string;
  current_step: TicketStep;
  requester_name?: string;
};

export function TicketTable({
  tickets,
  emptyMessage,
  sort,
  sortHref,
}: {
  tickets: TicketRow[];
  emptyMessage: string;
  sort?: "newest" | "oldest";
  sortHref?: string;
}) {
  if (tickets.length === 0) {
    return (
      <div className="card">
        <div className="empty">{emptyMessage}</div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="table-wrap">
        <table className="job-table">
          <thead>
            <tr>
              <th>เลขที่ใบงาน</th>
              <th>อุปกรณ์ / หน่วยงาน</th>
              <th>สถานะ</th>
              <th>
                {sortHref ? (
                  <Link href={sortHref} className="sort-th">
                    วันที่แจ้ง
                    <svg width="10" height="12" viewBox="0 0 10 12" fill="none">
                      <path d="M5 0L9.33 5H0.67L5 0Z" fill={sort === "oldest" ? "var(--accent)" : "var(--border)"} />
                      <path d="M5 12L0.67 7H9.33L5 12Z" fill={sort === "newest" ? "var(--accent)" : "var(--border)"} />
                    </svg>
                  </Link>
                ) : (
                  "วันที่แจ้ง"
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="job-row">
                <td>
                  <Link href={`/tickets/${t.id}`} className="job-no" style={{ textDecoration: "none", color: "inherit" }}>
                    {t.ticket_no}
                  </Link>
                </td>
                <td>
                  <Link href={`/tickets/${t.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="job-equip">{t.equipment_name}</div>
                    <div className="job-meta">
                      {t.department}
                      {t.requester_name ? ` · ${t.requester_name}` : ""}
                    </div>
                  </Link>
                </td>
                <td>
                  <span className={`pill ${STEP_STATUS_CLASS[t.current_step]}`}>
                    {STEP_LABELS[t.current_step]}
                  </span>
                </td>
                <td className="job-meta">{formatThaiDate(t.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
