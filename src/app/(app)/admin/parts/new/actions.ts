"use server";

import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { createClient } from "@/lib/supabase/server";

type ActionState = { error: string };

export async function createPartAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN") && !hasRole(profile?.roles, "INV")) {
    return { error: "เฉพาะ INV หรือผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const name = String(formData.get("name") ?? "").trim();
  const unit = String(formData.get("unit") ?? "").trim();

  if (!name || !unit) {
    return { error: "กรุณาระบุชื่ออะไหล่และหน่วยนับ" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("parts_catalog").insert({ name, unit });

  if (error) {
    return { error: error.message };
  }

  redirect("/admin/parts");
}
