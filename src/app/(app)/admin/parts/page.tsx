import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";

export default async function AdminPartsPage() {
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
  const { data: parts } = await supabase.from("parts_catalog").select("*").order("name");

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>รายการอะไหล่</h2>
          <div className="sub">จัดการชื่ออะไหล่ หน่วยนับ และสถานะเปิด/เลิกใช้งาน</div>
        </div>
        <Link href="/admin/parts/new" className="btn btn-primary">
          + เพิ่มอะไหล่
        </Link>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table className="job-table">
            <thead>
              <tr>
                <th>ชื่ออะไหล่</th>
                <th>หน่วยนับ</th>
                <th>สถานะ</th>
              </tr>
            </thead>
            <tbody>
              {parts?.map((p) => (
                <tr key={p.id} className="job-row">
                  <td>
                    <Link href={`/admin/parts/${p.id}`} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className="job-equip">{p.name}</div>
                    </Link>
                  </td>
                  <td className="job-meta">{p.unit}</td>
                  <td>
                    <span className={`pill ${p.active ? "pill-success" : "pill-warning"}`}>
                      {p.active ? "ใช้งานอยู่" : "เลิกใช้แล้ว"}
                    </span>
                  </td>
                </tr>
              ))}
              {parts?.length === 0 && (
                <tr>
                  <td colSpan={3} className="job-meta" style={{ textAlign: "center", padding: "24px 0" }}>
                    ยังไม่มีรายการอะไหล่
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
