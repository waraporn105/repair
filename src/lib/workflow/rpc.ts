import "server-only";
import { createClient } from "@/lib/supabase/server";
import type {
  AttachmentKind,
  Database,
  EquipmentCategory,
  TicketPath,
  VendorResult,
} from "@/lib/supabase/types";

type Ticket = Database["public"]["Tables"]["tickets"]["Row"];
type Attachment = Database["public"]["Tables"]["attachments"]["Row"];
type FunctionName = keyof Database["public"]["Functions"];

export type RpcResult<T> = { data: T; error: null } | { data: null; error: string };

async function callRpc<Name extends FunctionName>(
  name: Name,
  args: Database["public"]["Functions"][Name]["Args"],
): Promise<RpcResult<Database["public"]["Functions"][Name]["Returns"]>> {
  const supabase = await createClient();
  // supabase-js ไม่สามารถ infer overload ของ .rpc() ผ่าน generic pass-through แบบนี้ได้
  // ความปลอดภัยด้านชนิดข้อมูลบังคับไว้ที่ลายเซ็นของ callRpc<Name> ด้านบนแล้วแทน
  const { data, error } = await supabase.rpc(name as never, args as never);

  if (error) {
    return { data: null, error: error.message };
  }

  return { data: data as Database["public"]["Functions"][Name]["Returns"], error: null };
}

/** ผู้เบิก แจ้งซ่อม */
export function createTicket(input: {
  department: string;
  equipmentName: string;
  symptom: string;
  contactPhone: string;
  equipmentCategory: EquipmentCategory;
  assetNo?: string | null;
}): Promise<RpcResult<Ticket>> {
  return callRpc("create_ticket", {
    p_department: input.department,
    p_equipment_name: input.equipmentName,
    p_symptom: input.symptom,
    p_contact_phone: input.contactPhone,
    p_equipment_category: input.equipmentCategory,
    p_asset_no: input.assetNo ?? null,
  });
}

/** ช่าง ลงความเห็น เลือกแนวทาง (ใช้ซ้ำตอนแก้ไขส่งใหม่หลังถูกตีกลับ) */
export function submitTechAssessment(input: {
  ticketId: string;
  path: TicketPath;
  techOpinion: string;
  unrepairableReason?: string | null;
  parts?: { partId: number; quantity: number }[];
}): Promise<RpcResult<Ticket>> {
  return callRpc("submit_tech_assessment", {
    p_ticket_id: input.ticketId,
    p_path: input.path,
    p_tech_opinion: input.techOpinion,
    p_unrepairable_reason: input.unrepairableReason ?? null,
    p_parts: (input.parts ?? []).map((p) => ({ part_id: p.partId, quantity: p.quantity })),
  });
}

/** ช่าง แก้ไขความเห็น/สาเหตุของตัวเอง (แก้ได้จนถึงก่อนหัวหน้าตัดสินใจ) */
export function updateTechOpinion(input: {
  ticketId: string;
  techOpinion: string;
}): Promise<RpcResult<Ticket>> {
  return callRpc("update_tech_opinion", {
    p_ticket_id: input.ticketId,
    p_tech_opinion: input.techOpinion,
  });
}

/** ตรวจสอบ อนุมัติ หรือ ตีกลับ */
export function inspectorReview(input: {
  ticketId: string;
  approve: boolean;
  rejectReason?: string | null;
}): Promise<RpcResult<Ticket>> {
  return callRpc("inspector_review", {
    p_ticket_id: input.ticketId,
    p_approve: input.approve,
    p_reject_reason: input.rejectReason ?? null,
  });
}

/** INV บันทึกเลขใบเบิก (SELF_REPAIR_PARTS) หรือยืนยันเอกสารครบ (UNREPAIRABLE), หรือ ตีกลับ */
export function invReview(input: {
  ticketId: string;
  approve: boolean;
  rejectReason?: string | null;
  invRequisitionNo?: string | null;
}): Promise<RpcResult<Ticket>> {
  return callRpc("inv_review", {
    p_ticket_id: input.ticketId,
    p_approve: input.approve,
    p_reject_reason: input.rejectReason ?? null,
    p_inv_requisition_no: input.invRequisitionNo ?? null,
  });
}

/** หัวหน้า อนุมัติปิดงาน / อนุมัติส่งห้าง หรือ ตีกลับ */
export function supervisorReview(input: {
  ticketId: string;
  approve: boolean;
  rejectReason?: string | null;
}): Promise<RpcResult<Ticket>> {
  return callRpc("supervisor_review", {
    p_ticket_id: input.ticketId,
    p_approve: input.approve,
    p_reject_reason: input.rejectReason ?? null,
  });
}

/** งานส่งห้าง: ช่างบันทึกการส่งเครื่อง */
export function vendorShip(input: {
  ticketId: string;
  vendorName: string;
  vendorSentAt?: string | null;
}): Promise<RpcResult<Ticket>> {
  return callRpc("vendor_ship", {
    p_ticket_id: input.ticketId,
    p_vendor_name: input.vendorName,
    p_vendor_sent_at: input.vendorSentAt ?? null,
  });
}

/** งานส่งห้าง: ช่างบันทึกผลที่ห้างแจ้งมา */
export function vendorReportResult(input: {
  ticketId: string;
  vendorResult: VendorResult;
}): Promise<RpcResult<Ticket>> {
  return callRpc("vendor_report_result", {
    p_ticket_id: input.ticketId,
    p_vendor_result: input.vendorResult,
  });
}

/** งานส่งห้าง: INV ยืนยันเอกสารครบตามผลห้างแล้วปิดงาน */
export function invFinalizeVendor(input: { ticketId: string }): Promise<RpcResult<Ticket>> {
  return callRpc("inv_finalize_vendor", {
    p_ticket_id: input.ticketId,
  });
}

/** บันทึก metadata ของไฟล์แนบ (ไฟล์จริงอัปโหลดเข้า storage bucket 'attachments' ก่อนแล้ว) */
export function addAttachment(input: {
  ticketId: string;
  kind: AttachmentKind;
  storagePath: string;
}): Promise<RpcResult<Attachment>> {
  return callRpc("add_attachment", {
    p_ticket_id: input.ticketId,
    p_kind: input.kind,
    p_storage_path: input.storagePath,
  });
}
