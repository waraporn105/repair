import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { STEP_LABELS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import { TicketFilterBar } from "@/components/ticket-filter-bar";
import type { TicketStep } from "@/lib/supabase/types";

const ALL_STEPS = Object.keys(STEP_LABELS) as TicketStep[];

function sanitize(value: string): string {
  return value.replace(/[,()]/g, " ").trim();
}

export default async function MyTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; step?: string; department?: string }>;
}) {
  const sp = await searchParams;
  const q = sanitize(sp.q ?? "");
  const step = (sp.step ?? "") as TicketStep | "";
  const department = sanitize(sp.department ?? "");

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

  const { data: tickets } = await query.order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-xl font-bold text-slate-900">งานที่ฉันแจ้ง</h1>

        <TicketFilterBar steps={ALL_STEPS} defaultValues={{ q, step, department }} />

        {(!tickets || tickets.length === 0) && (
          <p className="text-slate-500">
            {q || step || department ? "ไม่พบงานที่ตรงกับตัวกรอง" : "ยังไม่มีงานที่แจ้ง"}
          </p>
        )}

        <div className="flex flex-col gap-3">
          {tickets?.map((t) => (
            <Link
              key={t.id}
              href={`/tickets/${t.id}`}
              className="block rounded-xl bg-white p-4 shadow-sm hover:bg-slate-50"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">
                    {t.ticket_no} · {t.equipment_name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {t.department} · แจ้งเมื่อ {formatThaiDate(t.created_at)}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                  {STEP_LABELS[t.current_step]}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
