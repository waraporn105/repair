import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { stepsForRoles } from "@/lib/workflow/labels";
import { TicketFilterBar } from "@/components/ticket-filter-bar";
import { TicketTable } from "@/components/ticket-table";
import type { TicketStep } from "@/lib/supabase/types";

function sanitize(value: string): string {
  return value.replace(/[,()]/g, " ").trim();
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; step?: string; department?: string }>;
}) {
  const sp = await searchParams;
  const q = sanitize(sp.q ?? "");
  const step = (sp.step ?? "") as TicketStep | "";
  const department = sanitize(sp.department ?? "");

  const profile = await getCurrentProfile();
  const roles = profile?.roles ?? [];
  const steps = stepsForRoles(roles);
  const supabase = await createClient();

  // ถ้าเลือกขั้นที่ไม่ใช่บทบาทของตัวเอง ให้ถือว่าไม่มีงานตรงเงื่อนไข ไม่ใช่แสดงงานขั้นอื่น
  const effectiveSteps = step ? (steps.includes(step) ? [step] : []) : steps;

  let query = supabase.from("tickets").select("*");
  if (q) {
    query = query.or(`ticket_no.ilike.%${q}%,equipment_name.ilike.%${q}%`);
  }
  if (department) {
    query = query.ilike("department", `%${department}%`);
  }

  const { data: tickets } = effectiveSteps.length
    ? await query.in("current_step", effectiveSteps).order("created_at", { ascending: true })
    : { data: [] };

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>งานที่รอฉัน</h2>
          <div className="sub">งานที่ถึงคิวของบทบาทคุณ เรียงจากเก่าสุดก่อน</div>
        </div>
      </div>

      {steps.length === 0 ? (
        <div className="note-box">บัญชีนี้ไม่มีบทบาทที่ต้องดำเนินการ</div>
      ) : (
        <>
          <TicketFilterBar steps={steps} defaultValues={{ q, step, department }} />
          <TicketTable
            tickets={tickets ?? []}
            emptyMessage={q || step || department ? "ไม่พบงานที่ตรงกับตัวกรอง" : "ไม่มีงานที่รอดำเนินการตอนนี้"}
          />
        </>
      )}
    </div>
  );
}
