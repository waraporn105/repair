"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { addAttachment, createTicket } from "@/lib/workflow/rpc";
import type { EquipmentCategory } from "@/lib/supabase/types";

const MAX_PHOTOS = 5;
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const ALLOWED_PHOTO_TYPES = ["image/png", "image/jpeg", "image/webp"];

export async function createTicketAction(
  _: { error: string },
  formData: FormData,
): Promise<{ error: string }> {
  const department = String(formData.get("department") ?? "").trim();
  const equipmentName = String(formData.get("equipment_name") ?? "").trim();
  const assetNo = String(formData.get("asset_no") ?? "").trim();
  const symptom = String(formData.get("symptom") ?? "").trim();
  const contactPhone = String(formData.get("contact_phone") ?? "").trim();
  const equipmentCategory = String(formData.get("equipment_category") ?? "").trim() as EquipmentCategory;

  const photos = formData.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);

  if (photos.length > MAX_PHOTOS) {
    return { error: `แนบรูปได้สูงสุด ${MAX_PHOTOS} รูป` };
  }
  for (const photo of photos) {
    if (!ALLOWED_PHOTO_TYPES.includes(photo.type)) {
      return { error: "รองรับเฉพาะไฟล์รูปภาพ PNG, JPEG, WEBP" };
    }
    if (photo.size > MAX_PHOTO_SIZE) {
      return { error: "รูปภาพแต่ละรูปต้องไม่เกิน 10MB" };
    }
  }

  const { data, error } = await createTicket({
    department,
    equipmentName,
    symptom,
    contactPhone,
    equipmentCategory,
    assetNo: assetNo || null,
  });

  if (error || !data) {
    return { error: error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่" };
  }

  if (photos.length > 0) {
    const supabase = await createClient();
    for (const photo of photos) {
      const storagePath = `${data.id}/${Date.now()}-${photo.name}`;
      const fileBuffer = await photo.arrayBuffer();
      const { error: uploadError } = await supabase.storage
        .from("attachments")
        .upload(storagePath, fileBuffer, { contentType: photo.type });
      if (uploadError) continue;
      await addAttachment({ ticketId: data.id, kind: "PHOTO", storagePath });
    }
  }

  redirect(`/tickets/${data.id}`);
}
