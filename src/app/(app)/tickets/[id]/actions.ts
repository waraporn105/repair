"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import * as workflow from "@/lib/workflow/rpc";
import type { AttachmentKind, TicketPath, VendorResult } from "@/lib/supabase/types";

type ActionState = { error: string };

function ticketIdOf(formData: FormData): string {
  return String(formData.get("ticket_id") ?? "");
}

// สำเร็จแล้วพาไปหน้าเดิมพร้อม ?toast= เพื่อให้ PageToast (อยู่นอก section ที่จะหายไปเมื่อ step เปลี่ยน) แสดงข้อความได้
// tk คือเลขสุ่มกันข้อความซ้ำกันสองครั้งติดกันแล้ว toast ไม่ขึ้นใหม่ (ใช้เป็น React key เฉยๆ)
function doneWithToast(ticketId: string, message: string): never {
  const tk = Date.now();
  redirect(`/tickets/${ticketId}?toast=${encodeURIComponent(message)}&tk=${tk}`);
}

export async function submitTechAssessmentAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const path = String(formData.get("path") ?? "") as TicketPath;
  const techOpinion = String(formData.get("tech_opinion") ?? "");
  const unrepairableReason = String(formData.get("unrepairable_reason") ?? "");

  let parts: { partId: number; quantity: number }[] = [];
  if (path === "SELF_REPAIR_PARTS") {
    const partIds = formData.getAll("part_id").map(String);
    const quantities = formData.getAll("quantity").map(String);
    parts = partIds
      .map((id, i) => ({ partId: Number(id), quantity: Number(quantities[i] || 0) }))
      .filter((p) => p.quantity > 0);
  }

  const { error } = await workflow.submitTechAssessment({
    ticketId,
    path,
    techOpinion,
    unrepairableReason: unrepairableReason || null,
    parts,
  });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "ส่งความเห็นแล้ว");
}

export async function updateTechOpinionAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const techOpinion = String(formData.get("tech_opinion") ?? "");

  const { error } = await workflow.updateTechOpinion({ ticketId, techOpinion });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "แก้ไขความเห็นแล้ว");
}

export async function inspectorReviewAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const approve = formData.get("decision") === "approve";
  const rejectReason = String(formData.get("reject_reason") ?? "");

  const { error } = await workflow.inspectorReview({
    ticketId,
    approve,
    rejectReason: rejectReason || null,
  });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, approve ? "อนุมัติแล้ว" : "ตีกลับงานแล้ว");
}

export async function invReviewAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const approve = formData.get("decision") === "approve";
  const rejectReason = String(formData.get("reject_reason") ?? "");
  const invRequisitionNo = String(formData.get("inv_requisition_no") ?? "");

  const { error } = await workflow.invReview({
    ticketId,
    approve,
    rejectReason: rejectReason || null,
    invRequisitionNo: invRequisitionNo || null,
  });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, approve ? "ส่งหัวหน้าแล้ว" : "ตีกลับงานแล้ว");
}

export async function supervisorReviewAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const approve = formData.get("decision") === "approve";
  const rejectReason = String(formData.get("reject_reason") ?? "");

  const { error } = await workflow.supervisorReview({
    ticketId,
    approve,
    rejectReason: rejectReason || null,
  });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, approve ? "อนุมัติปิดงานแล้ว" : "ตีกลับงานแล้ว");
}

export async function vendorShipAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const vendorName = String(formData.get("vendor_name") ?? "");
  const vendorSentAt = String(formData.get("vendor_sent_at") ?? "");

  const { error } = await workflow.vendorShip({
    ticketId,
    vendorName,
    vendorSentAt: vendorSentAt || null,
  });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "บันทึกการส่งเครื่องแล้ว");
}

export async function vendorReportResultAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const vendorResult = String(formData.get("vendor_result") ?? "") as VendorResult;

  const { error } = await workflow.vendorReportResult({ ticketId, vendorResult });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "บันทึกผลห้างแล้ว");
}

export async function invFinalizeVendorAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);

  const { error } = await workflow.invFinalizeVendor({ ticketId });

  if (error) return { error };
  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "ยืนยันเอกสารครบ ปิดงานแล้ว");
}

export async function uploadAttachmentAction(
  _: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const ticketId = ticketIdOf(formData);
  const kind = String(formData.get("kind") ?? "") as AttachmentKind;
  const file = formData.get("file") as File | null;

  if (!file || file.size === 0) {
    return { error: "กรุณาเลือกไฟล์" };
  }

  const allowedTypes = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
  if (!allowedTypes.includes(file.type)) {
    return { error: "รองรับเฉพาะไฟล์ PDF และรูปภาพ" };
  }
  if (file.size > 10 * 1024 * 1024) {
    return { error: "ไฟล์ต้องไม่เกิน 10MB" };
  }

  const supabase = await createClient();
  const storagePath = `${ticketId}/${Date.now()}-${file.name}`;
  const fileBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("attachments")
    .upload(storagePath, fileBuffer, { contentType: file.type });

  if (uploadError) {
    return { error: uploadError.message };
  }

  const { error } = await workflow.addAttachment({ ticketId, kind, storagePath });
  if (error) return { error };

  revalidatePath(`/tickets/${ticketId}`);
  doneWithToast(ticketId, "แนบไฟล์แล้ว");
}
