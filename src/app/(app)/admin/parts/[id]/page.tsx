import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { EditPartForm } from "./edit-part-form";

export default async function EditPartPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  const allowed = hasRole(profile?.roles, "ADMIN") || hasRole(profile?.roles, "INV");

  if (!allowed) {
    return (
      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <div className="note-box">เฉพาะ INV หรือผู้ดูแลระบบเท่านั้นที่เข้าหน้านี้ได้</div>
      </div>
    );
  }

  const supabase = await createClient();
  const { data: part } = await supabase.from("parts_catalog").select("*").eq("id", Number(id)).single();
  if (!part) notFound();

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>{part.name}</h2>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <div className="section-title">แก้ไขข้อมูล</div>
        <EditPartForm part={part} />
      </div>
    </div>
  );
}
