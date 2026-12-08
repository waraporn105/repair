import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole, ROLE_LABELS } from "@/lib/auth/roles";

export default async function AdminUsersPage() {
  const profile = await getCurrentProfile();
  const isAdmin = hasRole(profile?.roles, "ADMIN");

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            เฉพาะผู้ดูแลระบบเท่านั้นที่เข้าหน้านี้ได้
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: users } = await supabase.from("profiles").select("*").order("username");

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl font-bold text-slate-900">จัดการผู้ใช้</h1>
          <Link
            href="/admin/users/new"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            เพิ่มผู้ใช้
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          {users?.map((u) => (
            <Link
              key={u.id}
              href={`/admin/users/${u.id}`}
              className="block rounded-xl bg-white p-4 shadow-sm hover:bg-slate-50"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-slate-900">
                    {u.display_name} ({u.username})
                  </p>
                  <p className="text-sm text-slate-500">{u.position ?? "-"}</p>
                </div>
                <span className="shrink-0 text-sm text-slate-500">
                  {u.roles.length > 0 ? u.roles.map((r) => ROLE_LABELS[r]).join(", ") : "ผู้เบิก"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
