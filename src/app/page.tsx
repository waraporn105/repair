import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { ROLE_LABELS, hasRole } from "@/lib/auth/roles";
import { signOut } from "./actions";

export default async function Home() {
  const profile = await getCurrentProfile();

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-start justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">ระบบแจ้งซ่อม IT</h1>
            <p className="text-sm text-slate-500">โรงพยาบาลอุตรดิตถ์</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              ออกจากระบบ
            </button>
          </form>
        </div>

        {profile ? (
          <div className="rounded-lg bg-slate-50 p-4">
            <p className="text-base text-slate-900">
              สวัสดีคุณ <span className="font-semibold">{profile.display_name}</span>
            </p>
            <p className="mt-1 text-sm text-slate-500">
              บทบาท:{" "}
              {profile.roles.length > 0
                ? profile.roles.map((r) => ROLE_LABELS[r]).join(", ")
                : "ผู้เบิก"}
            </p>
          </div>
        ) : (
          <p className="text-slate-500">ไม่พบข้อมูลผู้ใช้</p>
        )}

        <div className="mt-6 flex flex-col gap-3">
          <Link
            href="/tickets/new"
            className="rounded-lg bg-blue-600 px-4 py-3 text-center text-base font-semibold text-white hover:bg-blue-700"
          >
            แจ้งซ่อม
          </Link>
          <Link
            href="/tasks"
            className="rounded-lg border border-slate-300 px-4 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50"
          >
            งานที่รอฉัน
          </Link>
          <Link
            href="/my-tickets"
            className="rounded-lg border border-slate-300 px-4 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50"
          >
            งานที่ฉันแจ้ง
          </Link>
          {(hasRole(profile?.roles, "ADMIN") || hasRole(profile?.roles, "SUPERVISOR")) && (
            <Link
              href="/reports"
              className="rounded-lg border border-slate-300 px-4 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              รายงาน Excel
            </Link>
          )}
          {hasRole(profile?.roles, "ADMIN") && (
            <Link
              href="/admin/users"
              className="rounded-lg border border-slate-300 px-4 py-3 text-center text-base font-semibold text-slate-700 hover:bg-slate-50"
            >
              จัดการผู้ใช้
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
