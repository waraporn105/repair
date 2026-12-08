import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { STEP_LABELS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";

export default async function MyTicketsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: tickets } = await supabase
    .from("tickets")
    .select("*")
    .eq("requester_id", profile?.id ?? "")
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-6 text-xl font-bold text-slate-900">งานที่ฉันแจ้ง</h1>

        {(!tickets || tickets.length === 0) && (
          <p className="text-slate-500">ยังไม่มีงานที่แจ้ง</p>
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
