import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { STEP_LABELS, stepsForRoles } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import { TicketFilterBar } from "@/components/ticket-filter-bar";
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
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-xl font-bold text-slate-900">งานที่รอฉัน</h1>

        {steps.length === 0 && (
          <p className="text-slate-500">บัญชีนี้ไม่มีบทบาทที่ต้องดำเนินการ</p>
        )}

        {steps.length > 0 && <TicketFilterBar steps={steps} defaultValues={{ q, step, department }} />}

        {steps.length > 0 && (!tickets || tickets.length === 0) && (
          <p className="text-slate-500">
            {q || step || department ? "ไม่พบงานที่ตรงกับตัวกรอง" : "ไม่มีงานที่รอดำเนินการตอนนี้"}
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
                <span className="shrink-0 rounded-full bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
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
