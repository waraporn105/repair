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
      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <div className="note-box">เฉพาะผู้ดูแลระบบเท่านั้นที่เข้าหน้านี้ได้</div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: user } = await supabase.from("profiles").select("*").eq("id", id).single();
  if (!user) notFound();

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>{user.display_name}</h2>
          <span className="handle" style={{ marginTop: 4 }}>
            <span className="at">@</span>
            {user.username}
          </span>
        </div>
      </div>

      <div className="two-col">
        <div className="card card-pad">
          <div className="section-title">แก้ไขข้อมูล</div>
          <EditUserForm user={user} />
        </div>

        <div className="card card-pad">
          <div className="section-title">รีเซ็ตรหัสผ่าน</div>
          <ResetPasswordForm userId={user.id} />
        </div>
      </div>
    </div>
  );
}
