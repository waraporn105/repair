import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { EditUserForm } from "./edit-user-form";
import { ResetPasswordForm } from "./reset-password-form";

export default async function EditUserPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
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
  const { data: user } = await supabase.from("profiles").select("*").eq("id", id).single();
  if (!user) notFound();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto flex max-w-lg flex-col gap-6">
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h1 className="mb-1 text-xl font-bold text-slate-900">{user.display_name}</h1>
          <p className="mb-6 text-sm text-slate-500">ชื่อผู้ใช้ {user.username}</p>
          <EditUserForm user={user} />
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="mb-4 text-base font-bold text-slate-900">รีเซ็ตรหัสผ่าน</h2>
          <ResetPasswordForm userId={user.id} />
        </div>
      </div>
    </div>
  );
}
