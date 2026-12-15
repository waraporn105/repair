import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { EQUIPMENT_CATEGORY_LABELS, PATH_LABELS, STEP_LABELS } from "@/lib/workflow/labels";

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

      <div className="card card-pad" style={{ maxWidth: 480 }}>
        {!allowed ? (
          <div className="note-box">เฉพาะผู้ดูแลระบบหรือหัวหน้าเท่านั้นที่ดาวน์โหลดรายงานนี้ได้</div>
        ) : (
          <form action="/reports/export" method="get" className="flex flex-col">
            <div className="grid-2">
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
            </div>

            <div className="field">
              <label htmlFor="department">หน่วยงาน (ถ้าต้องการกรอง)</label>
              <input id="department" name="department" placeholder="ชื่อหน่วยงาน" />
            </div>

            <div className="grid-2">
              <div className="field">
                <label htmlFor="category">ประเภทอุปกรณ์</label>
                <select id="category" name="category" defaultValue="">
                  <option value="">ทั้งหมด</option>
                  {Object.entries(EQUIPMENT_CATEGORY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="path">แนวทางซ่อม</label>
                <select id="path" name="path" defaultValue="">
                  <option value="">ทั้งหมด</option>
                  {Object.entries(PATH_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="step">สถานะงาน</label>
              <select id="step" name="step" defaultValue="">
                <option value="">ทั้งหมด</option>
                {Object.entries(STEP_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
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
