import { createClient } from "@/lib/supabase/server";
import { STEP_LABELS } from "@/lib/workflow/labels";
import { TicketFilterBar } from "@/components/ticket-filter-bar";
import { TicketTable } from "@/components/ticket-table";
import { toggleSortHref } from "@/lib/workflow/sort";
import type { EquipmentCategory, TicketStep } from "@/lib/supabase/types";

const ALL_STEPS = Object.keys(STEP_LABELS) as TicketStep[];

function sanitize(value: string): string {
  return value.replace(/[,()]/g, " ").trim();
}

export default async function TicketsListPage({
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

  const supabase = await createClient();

  let query = supabase.from("tickets").select("*");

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

  const { data: tickets } = await query.order("created_at", { ascending: sort === "oldest" }).limit(200);

  const requesterIds = Array.from(new Set((tickets ?? []).map((t) => t.requester_id)));
  const { data: requesters } = requesterIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", requesterIds)
    : { data: [] as { id: string; display_name: string }[] };
  const requesterMap = new Map((requesters ?? []).map((r) => [r.id, r.display_name]));

  const rows = (tickets ?? []).map((t) => ({ ...t, requester_name: requesterMap.get(t.requester_id) }));

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>รายการแจ้งซ่อม</h2>
          <div className="sub">ค้นหาและดูใบงานซ่อมทั้งหมดในระบบ ไม่จำกัดหน่วยงาน</div>
        </div>
      </div>

      <TicketFilterBar steps={ALL_STEPS} defaultValues={{ q, step, department, category, sort }} />
      <TicketTable
        tickets={rows}
        emptyMessage={q || step || department || category ? "ไม่พบงานที่ตรงกับตัวกรอง" : "ยังไม่มีงานซ่อมในระบบ"}
        sort={sort}
        sortHref={toggleSortHref({ q, step, department, category, sort })}
      />
    </div>
  );
}
