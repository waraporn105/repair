"use server";

import { revalidatePath } from "next/cache";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { usernameToEmail } from "@/lib/auth/username";
import type { UserRole } from "@/lib/supabase/types";

type ActionState = { error: string; success?: boolean };

export async function updateUserAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN")) {
    return { error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const userId = String(formData.get("user_id") ?? "");
  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  const roles = formData.getAll("roles") as UserRole[];

  if (!username || !displayName) {
    return { error: "กรุณาระบุชื่อผู้ใช้และชื่อ-นามสกุล" };
  }

  const admin = createAdminClient();

  const { data: existing } = await admin
    .from("profiles")
    .select("id")
    .eq("username", username)
    .neq("id", userId)
    .maybeSingle();
  if (existing) {
    return { error: "มีชื่อผู้ใช้นี้อยู่แล้ว" };
  }

  const { data: current } = await admin.from("profiles").select("username").eq("id", userId).single();
  if (current && current.username !== username) {
    const { error: emailError } = await admin.auth.admin.updateUserById(userId, {
      email: usernameToEmail(username),
    });
    if (emailError) {
      return { error: emailError.message };
    }
  }

  const { error } = await admin
    .from("profiles")
    .update({ username, display_name: displayName, position: position || null, roles })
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
