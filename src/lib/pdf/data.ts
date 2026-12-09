import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { TicketPath, TicketStep, VendorResult } from "@/lib/supabase/types";

export type SignatureInfo = { name: string; position: string | null; at: string } | null;

export type RepairSlipData = {
  ticket: {
    id: string;
    ticketNo: string;
    department: string;
    createdAt: string;
    contactPhone: string | null;
    equipmentName: string;
    assetNo: string | null;
    symptom: string;
    path: TicketPath | null;
    currentStep: TicketStep;
    techOpinion: string | null;
    unrepairableReason: string | null;
    invRequisitionNo: string | null;
    vendorResult: VendorResult | null;
  };
  parts: { name: string; quantity: number; unit: string }[];
  signatures: {
    requester: SignatureInfo;
    inspectorApproved: SignatureInfo;
    techSubmitted: SignatureInfo;
    supervisorApproved: SignatureInfo;
  };
  // หน้า 2 (ใบแจ้งหัวหน้าเรื่องจัดซื้อ) แสดงเฉพาะทางที่ผ่าน INV
  showPurchaseNotice: boolean;
};

function lastByAction<T extends { action: string; actor_id: string | null; created_at: string }>(
  rows: T[],
  action: string,
): T | undefined {
  for (let i = rows.length - 1; i >= 0; i--) {
    if (rows[i].action === action) return rows[i];
  }
  return undefined;
}

export async function buildRepairSlipData(ticketId: string): Promise<RepairSlipData | null> {
  const supabase = await createClient();

  const { data: ticket } = await supabase.from("tickets").select("*").eq("id", ticketId).single();
  if (!ticket) return null;

  const { data: history } = await supabase
    .from("ticket_history")
    .select("*")
    .eq("ticket_id", ticketId)
    .order("created_at", { ascending: true });

  const rows = history ?? [];
  const actorIds = Array.from(new Set(rows.map((h) => h.actor_id).filter((x): x is string => !!x)));
  const { data: actors } = actorIds.length
    ? await supabase.from("profiles").select("id, display_name, position").in("id", actorIds)
    : { data: [] as { id: string; display_name: string; position: string | null }[] };
  const actorMap = new Map((actors ?? []).map((a) => [a.id, a]));

  function signatureFor(action: string): SignatureInfo {
    const row = lastByAction(rows, action);
    if (!row || !row.actor_id) return null;
    const actor = actorMap.get(row.actor_id);
    if (!actor) return null;
    return { name: actor.display_name, position: actor.position, at: row.created_at };
  }

  const { data: ticketPartsRaw } = await supabase
    .from("ticket_parts")
    .select("part_id, quantity")
    .eq("ticket_id", ticketId);

  const partIds = (ticketPartsRaw ?? []).map((tp) => tp.part_id);
  const { data: partsForTicket } = partIds.length
    ? await supabase.from("parts_catalog").select("id, name, unit").in("id", partIds)
    : { data: [] as { id: number; name: string; unit: string }[] };
  const partMap = new Map((partsForTicket ?? []).map((p) => [p.id, p]));
  const parts = (ticketPartsRaw ?? [])
    .map((tp) => {
      const part = partMap.get(tp.part_id);
      return part ? { name: part.name, quantity: tp.quantity, unit: part.unit } : null;
    })
    .filter((p): p is { name: string; quantity: number; unit: string } => p !== null);

  return {
    ticket: {
      id: ticket.id,
      ticketNo: ticket.ticket_no,
      department: ticket.department,
      createdAt: ticket.created_at,
      contactPhone: ticket.contact_phone,
      equipmentName: ticket.equipment_name,
      assetNo: ticket.asset_no,
      symptom: ticket.symptom,
      path: ticket.path,
      currentStep: ticket.current_step,
      techOpinion: ticket.tech_opinion,
      unrepairableReason: ticket.unrepairable_reason,
      invRequisitionNo: ticket.inv_requisition_no,
      vendorResult: ticket.vendor_result,
    },
    parts,
    signatures: {
      requester: signatureFor("แจ้งซ่อม"),
      inspectorApproved: signatureFor("ตรวจสอบอนุมัติ"),
      techSubmitted: signatureFor("ช่างลงความเห็น"),
      supervisorApproved: signatureFor("อนุมัติปิดงาน") ?? signatureFor("อนุมัติให้ส่งห้าง"),
    },
    showPurchaseNotice: ticket.path === "SELF_REPAIR_PARTS" || ticket.path === "UNREPAIRABLE",
  };
}
