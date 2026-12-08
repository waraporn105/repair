"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/lib/supabase/types";

type ActionState = { error: string; success?: boolean };

export async function updateUserAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN")) {
    return { error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const userId = String(formData.get("user_id") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  const roles = formData.getAll("roles") as UserRole[];

  if (!displayName) {
    return { error: "กรุณาระบุชื่อ-นามสกุล" };
  }

  const admin = createAdminClient();
  const { error } = await admin
    .from("profiles")
    .update({ display_name: displayName, position: position || null, roles })
    .eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/admin/users/${userId}`);
  revalidatePath("/admin/users");
  return { error: "", success: true };
}

export async function resetPasswordAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN")) {
    return { error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const userId = String(formData.get("user_id") ?? "");
  const password = String(formData.get("password") ?? "");

  if (password.length < 8) {
    return { error: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.updateUserById(userId, { password });

  if (error) {
    return { error: error.message };
  }

  return { error: "", success: true };
}
