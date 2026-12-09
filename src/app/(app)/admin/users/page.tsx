import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole, ROLE_LABELS } from "@/lib/auth/roles";

export default async function AdminUsersPage() {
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
  const { data: users } = await supabase.from("profiles").select("*").order("username");

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>จัดการผู้ใช้</h2>
          <div className="sub">เพิ่มผู้ใช้ รีเซ็ตรหัสผ่าน และกำหนดบทบาท</div>
        </div>
        <Link href="/admin/users/new" className="btn btn-primary">
          + เพิ่มผู้ใช้
        </Link>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="job-table">
            <thead>
              <tr>
                <th>ชื่อ-นามสกุล</th>
                <th>ตำแหน่ง</th>
                <th>บทบาท</th>
              </tr>
            </thead>
            <tbody>
              {users?.map((u) => (
                <tr key={u.id} className="job-row">
                  <td>
                    <Link href={`/admin/users/${u.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className="job-equip">{u.display_name}</div>
                      <div className="job-meta">{u.username}</div>
                    </Link>
                  </td>
                  <td className="job-meta">{u.position ?? "-"}</td>
                  <td className="job-meta">
                    {u.roles.length > 0 ? u.roles.map((r) => ROLE_LABELS[r]).join(", ") : "ผู้เบิก"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
