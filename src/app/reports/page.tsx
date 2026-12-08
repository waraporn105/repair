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
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-900">รายงานสรุปงานซ่อมรายเดือน</h1>
        <p className="mb-6 text-sm text-slate-500">ดาวน์โหลดรายงานเป็นไฟล์ Excel</p>

        {!allowed ? (
          <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
            เฉพาะผู้ดูแลระบบหรือหัวหน้าเท่านั้นที่ดาวน์โหลดรายงานนี้ได้
          </p>
        ) : (
          <form action="/reports/export" method="get" className="flex flex-col gap-4">
            <div>
              <label htmlFor="month" className="mb-1 block text-base font-medium text-slate-700">
                เดือน
              </label>
              <select
                id="month"
                name="month"
                defaultValue={currentMonth}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
              >
                {THAI_MONTHS.map((label, i) => (
                  <option key={i} value={i + 1}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="year" className="mb-1 block text-base font-medium text-slate-700">
                ปี (พ.ศ.)
              </label>
              <select
                id="year"
                name="year"
                defaultValue={currentBuddhistYear}
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700"
            >
              ดาวน์โหลด Excel
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
