import Link from "next/link";
import { REJECTED_STATUS_CLASS, STEP_LABELS, STEP_STATUS_CLASS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import type { TicketStep } from "@/lib/supabase/types";

type TaskRow = {
  id: string;
  ticket_no: string;
  equipment_name: string;
  department: string;
  current_step: TicketStep;
  created_at: string;
  reject_reason: string | null;
};

function rowMeta(t: TaskRow): { badge: string; badgeClass: string; actionLabel: string } {
  if (t.current_step === "AWAITING_TECH" && t.reject_reason) {
    return { badge: "ตีกลับ", badgeClass: REJECTED_STATUS_CLASS, actionLabel: "แก้ไขและส่งใหม่" };
  }
  if (t.current_step === "AWAITING_TECH") {
    return { badge: "งานใหม่", badgeClass: STEP_STATUS_CLASS.AWAITING_TECH, actionLabel: "ตรวจสอบงาน" };
  }
  return { badge: STEP_LABELS[t.current_step], badgeClass: STEP_STATUS_CLASS[t.current_step], actionLabel: "ดำเนินการ" };
}

export function TechTaskList({ tasks }: { tasks: TaskRow[] }) {
  if (tasks.length === 0) {
    return (
      <div className="card">
        <div className="empty">ไม่มีงานที่ต้องดำเนินการตอนนี้</div>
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
              <th>ประเภทงาน</th>
              <th>วันที่แจ้ง</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => {
              const meta = rowMeta(t);
              return (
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
                    <span className={`pill ${meta.badgeClass}`}>{meta.badge}</span>
                  </td>
                  <td className="job-meta">{formatThaiDate(t.created_at)}</td>
                  <td>
                    <Link href={`/tickets/${t.id}`} className="btn btn-sm">
                      {meta.actionLabel}
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
