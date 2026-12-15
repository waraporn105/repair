import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { STEP_LABELS, stepsForRoles } from "@/lib/workflow/labels";
import { formatThaiDateTime } from "@/lib/workflow/date";
import { RecentTicketList } from "@/components/recent-ticket-list";
import { TechTaskList } from "@/components/tech-task-list";
import type { UserRole } from "@/lib/supabase/types";

const EQUIPMENT_CATEGORIES = [
  { label: "คอมพิวเตอร์ / โน้ตบุ๊ก", query: "COMPUTER", icon: <><path d="M4 5h16v11H4z" /><path d="M2 19h20M9 19l1-3h4l1 3" /></> },
  { label: "เครื่องพิมพ์ / สแกนเนอร์", query: "PRINTER", icon: <><rect x="5" y="8" width="14" height="8" rx="1" /><path d="M7 8V4h10v4M7 16v4h10v-4" /></> },
  { label: "เครือข่าย / อินเทอร์เน็ต", query: "NETWORK", icon: <><path d="M5 12a7 7 0 0 1 14 0" /><path d="M8 15a4 4 0 0 1 8 0" /><circle cx="12" cy="19" r="1.3" /></> },
  { label: "ซอฟต์แวร์ / บัญชีผู้ใช้", query: "SOFTWARE", icon: <><rect x="4" y="5" width="16" height="12" rx="1" /><path d="M8 10h8M8 14h5" /></> },
  { label: "อื่น ๆ (IT)", query: "OTHER", icon: <><circle cx="6" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18" cy="12" r="1.5" /></> },
];

export default async function Home() {
  const profile = await getCurrentProfile();
  const roles = profile?.roles ?? [];

  if (roles.length === 0) {
    return <ReporterHome profile={profile} />;
  }

  return <StaffHome profile={profile} roles={roles} />;
}

async function ReporterHome({ profile }: { profile: { id: string; display_name: string; position: string | null } | null }) {
  const supabase = await createClient();

  const { data: tickets } = await supabase
    .from("tickets")
    .select("id, ticket_no, equipment_name, current_step, path, created_at, reject_reason")
    .eq("requester_id", profile?.id ?? "")
    .order("created_at", { ascending: false });

  const all = tickets ?? [];
  const awaitingTech = all.filter((t) => t.current_step === "AWAITING_TECH").length;
  const closed = all.filter((t) => t.current_step === "CLOSED").length;
  const inProgress = all.length - awaitingTech - closed;

  return (
    <div className="portal-main-narrow">
      <div className="portal-hero">
        <div className="greet">สวัสดี</div>
        <h1>คุณ{profile?.display_name ?? "-"}</h1>
        {profile?.position && <div className="dept">{profile.position}</div>}

        <div className="portal-cta-row">
          <Link href="/tickets/new" className="btn btn-primary">
            + แจ้งซ่อมใหม่
          </Link>
          <Link href="/my-tickets" className="btn btn-ghost">
            ดูประวัติทั้งหมด
          </Link>
        </div>

        <div className="portal-chip-row">
          {EQUIPMENT_CATEGORIES.map((c) => (
            <Link
              key={c.label}
              href={`/tickets/new?category=${c.query}`}
              className="portal-chip"
            >
              <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                {c.icon}
              </svg>
              {c.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="section-label">งานของฉัน</div>
      <div className="stat-row">
        <Link href="/my-tickets?step=AWAITING_TECH" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n">{awaitingTech}</div>
          <div className="l">รอดำเนินการ</div>
        </Link>
        <Link href="/my-tickets" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n">{inProgress}</div>
          <div className="l">กำลังดำเนินการ</div>
        </Link>
        <Link href="/my-tickets?step=CLOSED" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n">{closed}</div>
          <div className="l">เสร็จสิ้นแล้ว</div>
        </Link>
      </div>

      <div className="section-label">ประวัติการแจ้งซ่อมล่าสุด</div>
      <RecentTicketList tickets={all} />

      <div className="portal-help-card">
        <svg className="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.6A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8 9.6a16 16 0 0 0 6 6l1.1-1.2a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2Z" />
        </svg>
        <div>
          <b>ติดต่องานซ่อมบำรุง</b>
          <div className="d">โทรภายใน 1234 · เวลาทำการ 08:00–16:30 น. (จันทร์–ศุกร์)</div>
        </div>
      </div>
    </div>
  );
}

async function StaffHome({
  profile,
  roles,
}: {
  profile: { id: string; display_name: string; position: string | null } | null;
  roles: UserRole[];
}) {
  const supabase = await createClient();
  const steps = stepsForRoles(roles);

  const { data: pendingRaw } = steps.length
    ? await supabase
        .from("tickets")
        .select("id, ticket_no, equipment_name, department, current_step, created_at, reject_reason")
        .in("current_step", steps)
        .order("created_at", { ascending: true })
    : { data: [] };

  const pending = pendingRaw ?? [];

  const { data: historyAll } = await supabase
    .from("ticket_history")
    .select("id, ticket_id, action, reason, to_step, created_at")
    .eq("actor_id", profile?.id ?? "")
    .order("created_at", { ascending: false })
    .limit(500);

  const recentHistory = (historyAll ?? []).slice(0, 8);
  const totalResponsible = new Set((historyAll ?? []).map((h) => h.ticket_id)).size;

  const historyTicketIds = Array.from(new Set(recentHistory.map((h) => h.ticket_id)));
  const { data: historyTickets } = historyTicketIds.length
    ? await supabase.from("tickets").select("id, ticket_no, equipment_name").in("id", historyTicketIds)
    : { data: [] as { id: string; ticket_no: string; equipment_name: string }[] };
  const ticketMap = new Map((historyTickets ?? []).map((t) => [t.id, t]));

  return (
    <div>
      <div className="portal-hero">
        <div className="greet">สวัสดี</div>
        <h1>คุณ{profile?.display_name ?? "-"}</h1>
        {profile?.position && <div className="dept">{profile.position}</div>}

        <div className="portal-cta-row">
          {steps.length > 0 && (
            <Link href="/tasks" className="btn btn-primary">
              ดูงานที่รอดำเนินการ
            </Link>
          )}
          {roles.includes("ADMIN") && (
            <Link href="/admin/users" className="btn btn-ghost">
              จัดการผู้ใช้
            </Link>
          )}
        </div>
      </div>

      <div className="stat-row">
        <Link href="/tasks" className="stat-tile" style={{ textDecoration: "none" }}>
          <div className="n" style={{ color: "var(--info)" }}>
            {pending.length}
          </div>
          <div className="l">งานที่รอดำเนินการ</div>
        </Link>
        <div className="stat-tile">
          <div className="n">{totalResponsible}</div>
          <div className="l">งานที่รับผิดชอบทั้งหมด</div>
        </div>
      </div>

      <div className="page-head" style={{ marginTop: 6, marginBottom: 10 }}>
        <div className="section-title" style={{ margin: 0 }}>
          งานที่ต้องดำเนินการ
        </div>
        <Link href="/tasks" className="btn btn-sm">
          ดูทั้งหมด
        </Link>
      </div>
      <TechTaskList tasks={pending.slice(0, 8)} />

      <div className="card card-pad" style={{ marginTop: 20 }}>
        <div className="section-title">ประวัติการดำเนินงานล่าสุด</div>
        <div className="history">
          {recentHistory.length === 0 ? (
            <div className="empty">ยังไม่มีประวัติการดำเนินงาน</div>
          ) : (
            recentHistory.map((h) => {
              const t = ticketMap.get(h.ticket_id);
              return (
                <div key={h.id} className="hist-item">
                  <div className={`hist-dot ${h.reason ? "critical" : ""}`} />
                  <div className="hist-body">
                    <b>{t ? `${t.ticket_no} · ${t.equipment_name}` : "-"}</b>
                    <div className="when">
                      {formatThaiDateTime(h.created_at)} · โดย {profile?.display_name ?? "-"}
                    </div>
                    <div className="note">
                      {h.action}
                      {h.to_step && <> → {STEP_LABELS[h.to_step]}</>}
                      {h.reason && (
                        <>
                          <br />
                          เหตุผล: {h.reason}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
