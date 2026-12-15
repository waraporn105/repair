import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { STEP_LABELS } from "@/lib/workflow/labels";
import { TicketFilterBar } from "@/components/ticket-filter-bar";
import { TicketTable } from "@/components/ticket-table";
import { toggleSortHref } from "@/lib/workflow/sort";
import type { EquipmentCategory, TicketStep } from "@/lib/supabase/types";

const ALL_STEPS = Object.keys(STEP_LABELS) as TicketStep[];

function sanitize(value: string): string {
  return value.replace(/[,()]/g, " ").trim();
}

export default async function MyTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; step?: string; department?: string; category?: string; sort?: string }>;
}) {
  const sp = await searchParams;
  const q = sanitize(sp.q ?? "");
  const step = (sp.step ?? "") as TicketStep | "";
  const department = sanitize(sp.department ?? "");
  const category = (sp.category ?? "") as EquipmentCategory | "";
  const sort = sp.sort === "oldest" ? "oldest" : "newest";

  const profile = await getCurrentProfile();
  const supabase = await createClient();

  let query = supabase
    .from("tickets")
    .select("*")
    .eq("requester_id", profile?.id ?? "");

  if (q) {
    query = query.or(`ticket_no.ilike.%${q}%,equipment_name.ilike.%${q}%`);
  }
  if (step) {
    query = query.eq("current_step", step);
  }
  if (department) {
    query = query.ilike("department", `%${department}%`);
  }
  if (category) {
    query = query.eq("equipment_category", category);
  }

  const { data: tickets } = await query.order("created_at", { ascending: sort === "oldest" });

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>งานที่ฉันแจ้ง</h2>
          <div className="sub">ใบงานซ่อมทั้งหมดที่คุณเป็นผู้แจ้ง พร้อมสถานะล่าสุด</div>
        </div>
      </div>

      <TicketFilterBar steps={ALL_STEPS} defaultValues={{ q, step, department, category, sort }} />
      <TicketTable
        tickets={tickets ?? []}
        emptyMessage={q || step || department || category ? "ไม่พบงานที่ตรงกับตัวกรอง" : "ยังไม่มีงานที่แจ้ง"}
        sort={sort}
        sortHref={toggleSortHref({ q, step, department, category, sort })}
      />
    </div>
  );
}
