import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";

const THAI_MONTHS = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

export default async function ReportsPage() {
  const profile = await getCurrentProfile();
  const roles = profile?.roles ?? [];
  const allowed = hasRole(roles, "ADMIN") || hasRole(roles, "SUPERVISOR");

  const now = new Date();
  const currentBuddhistYear = now.getFullYear() + 543;
  const currentMonth = now.getMonth() + 1;
  const years = [currentBuddhistYear, currentBuddhistYear - 1, currentBuddhistYear - 2];

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>รายงานสรุปงานซ่อมรายเดือน</h2>
          <div className="sub">ดาวน์โหลดรายงานเป็นไฟล์ Excel</div>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 420 }}>
        {!allowed ? (
          <div className="note-box">เฉพาะผู้ดูแลระบบหรือหัวหน้าเท่านั้นที่ดาวน์โหลดรายงานนี้ได้</div>
        ) : (
          <form action="/reports/export" method="get" className="flex flex-col">
            <div className="field">
              <label htmlFor="month">เดือน</label>
              <select id="month" name="month" defaultValue={currentMonth}>
                {THAI_MONTHS.map((label, i) => (
                  <option key={i} value={i + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="year">ปี (พ.ศ.)</label>
              <select id="year" name="year" defaultValue={currentBuddhistYear}>
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="btn btn-primary">
              ดาวน์โหลด Excel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
