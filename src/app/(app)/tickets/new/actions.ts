"use server";

import { redirect } from "next/navigation";
import { createTicket } from "@/lib/workflow/rpc";

export async function createTicketAction(
  _: { error: string },
  formData: FormData,
): Promise<{ error: string }> {
  const department = String(formData.get("department") ?? "").trim();
  const equipmentName = String(formData.get("equipment_name") ?? "").trim();
  const assetNo = String(formData.get("asset_no") ?? "").trim();
  const symptom = String(formData.get("symptom") ?? "").trim();
  const contactPhone = String(formData.get("contact_phone") ?? "").trim();

  const { data, error } = await createTicket({
    department,
    equipmentName,
    symptom,
    contactPhone,
    assetNo: assetNo || null,
  });

  if (error || !data) {
    return { error: error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่" };
  }

  redirect(`/tickets/${data.id}`);
}
