import "server-only";
import ExcelJS from "exceljs";
import { createClient } from "@/lib/supabase/server";
import { EQUIPMENT_CATEGORY_LABELS, PATH_LABELS, STEP_LABELS } from "@/lib/workflow/labels";
import { formatThaiDate } from "@/lib/workflow/date";
import type { EquipmentCategory, TicketPath, TicketStep } from "@/lib/supabase/types";

// buddhistYear เช่น 2569, month 1-12
export function monthRange(buddhistYear: number, month: number) {
  const gregorianYear = buddhistYear - 543;
  const start = new Date(Date.UTC(gregorianYear, month - 1, 1));
  const end = new Date(Date.UTC(gregorianYear, month, 1));
  return { start, end };
}

export type MonthlyReportFilters = {
  department?: string;
  equipmentCategory?: EquipmentCategory;
  path?: TicketPath;
  step?: TicketStep;
};

export async function buildMonthlyReportWorkbook(
  buddhistYear: number,
  month: number,
  filters: MonthlyReportFilters = {},
) {
  const supabase = await createClient();
  const { start, end } = monthRange(buddhistYear, month);

  let query = supabase
    .from("tickets")
    .select("*")
    .gte("created_at", start.toISOString())
    .lt("created_at", end.toISOString());

  if (filters.department) {
    query = query.ilike("department", `%${filters.department}%`);
  }
  if (filters.equipmentCategory) {
    query = query.eq("equipment_category", filters.equipmentCategory);
  }
  if (filters.path) {
    query = query.eq("path", filters.path);
  }
  if (filters.step) {
    query = query.eq("current_step", filters.step);
  }

  const { data: tickets } = await query.order("created_at", { ascending: true });

  const rows = tickets ?? [];

  const requesterIds = Array.from(new Set(rows.map((t) => t.requester_id)));
  const { data: requesters } = requesterIds.length
    ? await supabase.from("profiles").select("id, display_name").in("id", requesterIds)
    : { data: [] as { id: string; display_name: string }[] };
  const requesterMap = new Map((requesters ?? []).map((r) => [r.id, r.display_name]));

  const ticketIds = rows.map((t) => t.id);
  const { data: ticketPartsRaw } = ticketIds.length
    ? await supabase.from("ticket_parts").select("ticket_id, part_id, quantity").in("ticket_id", ticketIds)
    : { data: [] as { ticket_id: string; part_id: number; quantity: number }[] };

  const partIds = Array.from(new Set((ticketPartsRaw ?? []).map((tp) => tp.part_id)));
  const { data: partsForTickets } = partIds.length
    ? await supabase.from("parts_catalog").select("id, name, unit").in("id", partIds)
    : { data: [] as { id: number; name: string; unit: string }[] };
  const partMap = new Map((partsForTickets ?? []).map((p) => [p.id, p]));

  const partsByTicket = new Map<string, string[]>();
  for (const tp of ticketPartsRaw ?? []) {
    const part = partMap.get(tp.part_id);
    if (!part) continue;
    const label = `${part.name} x${tp.quantity} ${part.unit}`;
    const list = partsByTicket.get(tp.ticket_id) ?? [];
    list.push(label);
    partsByTicket.set(tp.ticket_id, list);
  }

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "ระบบแจ้งซ่อม IT โรงพยาบาลอุตรดิตถ์";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(`${month}-${buddhistYear}`);

  sheet.columns = [
    { header: "เลขที่ใบงาน", key: "ticketNo", width: 14 },
    { header: "วันที่แจ้ง", key: "createdAt", width: 16 },
    { header: "หน่วยงาน", key: "department", width: 22 },
    { header: "ผู้แจ้ง", key: "requester", width: 18 },
    { header: "ประเภทอุปกรณ์", key: "equipmentCategory", width: 20 },
    { header: "อุปกรณ์", key: "equipment", width: 20 },
    { header: "เลขครุภัณฑ์", key: "assetNo", width: 14 },
    { header: "อาการ", key: "symptom", width: 32 },
    { header: "แนวทาง", key: "path", width: 26 },
    { header: "สถานะปัจจุบัน", key: "step", width: 18 },
    { header: "อะไหล่ที่ใช้", key: "parts", width: 28 },
    { header: "เลขที่ใบเบิก", key: "invNo", width: 14 },
    { header: "ห้าง/ร้าน", key: "vendorName", width: 20 },
    { header: "ผลห้าง", key: "vendorResult", width: 12 },
    { header: "วันที่ปิดงาน", key: "closedAt", width: 16 },
  ];
  sheet.getRow(1).font = { bold: true };

  for (const t of rows) {
    sheet.addRow({
      ticketNo: t.ticket_no,
      createdAt: formatThaiDate(t.created_at),
      department: t.department,
      requester: requesterMap.get(t.requester_id) ?? "-",
      equipmentCategory: t.equipment_category ? EQUIPMENT_CATEGORY_LABELS[t.equipment_category] : "-",
      equipment: t.equipment_name,
      assetNo: t.asset_no ?? "-",
      symptom: t.symptom,
      path: t.path ? PATH_LABELS[t.path] : "-",
      step: STEP_LABELS[t.current_step],
      parts: (partsByTicket.get(t.id) ?? []).join(", ") || "-",
      invNo: t.inv_requisition_no ?? "-",
      vendorName: t.vendor_name ?? "-",
      vendorResult: t.vendor_result === "REPAIRED" ? "ซ่อมได้" : t.vendor_result === "NOT_REPAIRED" ? "ซ่อมไม่ได้" : "-",
      closedAt: formatThaiDate(t.closed_at),
    });
  }

  sheet.autoFilter = { from: "A1", to: "O1" };

  return { workbook, count: rows.length };
}
