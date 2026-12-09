import Link from "next/link";
import { STEP_LABELS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import type { TicketStep } from "@/lib/supabase/types";

type TicketRow = {
  id: string;
  ticket_no: string;
  equipment_name: string;
  department: string;
  created_at: string;
  current_step: TicketStep;
};

export function TicketTable({ tickets, emptyMessage }: { tickets: TicketRow[]; emptyMessage: string }) {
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
              <th>วันที่แจ้ง</th>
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
                    <div className="job-meta">{t.department}</div>
                  </Link>
                </td>
                <td>
                  <span className={`pill ${t.current_step === "CLOSED" ? "pill-success" : "pill-warning"}`}>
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
