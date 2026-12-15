"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

type ActionState = { error: string; success?: boolean };

export async function updatePartAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN") && !hasRole(profile?.roles, "INV")) {
    return { error: "เฉพาะ INV หรือผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const partId = String(formData.get("part_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();
  const active = formData.get("active") === "on";

  if (!name || !unit) {
    return { error: "กรุณาระบุชื่ออะไหล่และหน่วยนับ" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("parts_catalog")
    .update({ name, unit, active })
    .eq("id", Number(partId));

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/parts/${partId}`);
  revalidatePath("/admin/parts");
  return { error: "", success: true };
}
