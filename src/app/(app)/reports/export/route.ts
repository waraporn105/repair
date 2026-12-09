import { NextResponse, type NextRequest } from "next/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { buildMonthlyReportWorkbook } from "@/lib/reports/monthly";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const profile = await getCurrentProfile();
  if (!profile) {
    return NextResponse.json({ error: "ต้องเข้าสู่ระบบก่อน" }, { status: 401 });
  }
  if (!hasRole(profile.roles, "ADMIN") && !hasRole(profile.roles, "SUPERVISOR")) {
    return NextResponse.json({ error: "เฉพาะผู้ดูแลระบบหรือหัวหน้าเท่านั้นที่ดาวน์โหลดรายงานได้" }, { status: 403 });
  }

  const year = Number(request.nextUrl.searchParams.get("year"));
  const month = Number(request.nextUrl.searchParams.get("month"));

  if (!year || !month || month < 1 || month > 12) {
    return NextResponse.json({ error: "ปี/เดือนไม่ถูกต้อง" }, { status: 400 });
  }

  const { workbook } = await buildMonthlyReportWorkbook(year, month);
  const buffer = await workbook.xlsx.writeBuffer();

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="repair-report-${year}-${String(month).padStart(2, "0")}.xlsx"`,
    },
  });
}
