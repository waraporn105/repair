import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { stepsForRoles } from "@/lib/workflow/labels";

export default async function Home() {
  const profile = await getCurrentProfile();
  const roles = profile?.roles ?? [];
  const steps = stepsForRoles(roles);
  const supabase = await createClient();

  const { count: myTicketsCount } = await supabase
    .from("tickets")
    .select("id", { count: "exact", head: true })
    .eq("requester_id", profile?.id ?? "");

  const { count: myTasksCount } = steps.length
    ? await supabase
        .from("tickets")
        .select("id", { count: "exact", head: true })
        .in("current_step", steps)
    : { count: 0 };

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>หน้าแรก</h2>
          <div className="sub">
            สวัสดีคุณ <b>{profile?.display_name ?? "-"}</b>
          </div>
        </div>
        <Link href="/tickets/new" className="btn btn-primary">
          + แจ้งซ่อม
        </Link>
      </div>

      <div className="stat-row">
        <Link href="/tasks" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n" style={{ color: "var(--info)" }}>
            {myTasksCount ?? 0}
          </div>
          <div className="l">งานที่รอฉันดำเนินการ</div>
        </Link>
        <Link href="/my-tickets" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n">{myTicketsCount ?? 0}</div>
          <div className="l">งานที่ฉันแจ้งทั้งหมด</div>
        </Link>
      </div>

      <div className="card card-pad">
        <div className="section-title">ทางลัด</div>
        <div className="grid-2">
          <Link href="/tasks" className="btn btn-block">
            งานที่รอฉัน
          </Link>
          <Link href="/my-tickets" className="btn btn-block">
            งานที่ฉันแจ้ง
          </Link>
          {(hasRole(roles, "ADMIN") || hasRole(roles, "SUPERVISOR")) && (
            <Link href="/reports" className="btn btn-block">
              รายงาน Excel
            </Link>
          )}
          {hasRole(roles, "ADMIN") && (
            <Link href="/admin/users" className="btn btn-block">
              จัดการผู้ใช้
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
