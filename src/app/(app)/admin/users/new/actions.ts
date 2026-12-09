"use server";

import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { createAdminClient } from "@/lib/supabase/admin";
import { usernameToEmail } from "@/lib/auth/username";
import type { UserRole } from "@/lib/supabase/types";

type ActionState = { error: string };

export async function createUserAction(_: ActionState, formData: FormData): Promise<ActionState> {
  const profile = await getCurrentProfile();
  if (!hasRole(profile?.roles, "ADMIN")) {
    return { error: "เฉพาะผู้ดูแลระบบเท่านั้นที่ทำรายการนี้ได้" };
  }

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const displayName = String(formData.get("display_name") ?? "").trim();
  const position = String(formData.get("position") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const roles = formData.getAll("roles") as UserRole[];

  if (!username || !displayName || !password) {
    return { error: "กรุณากรอกชื่อผู้ใช้ ชื่อ-นามสกุล และรหัสผ่าน" };
  }
  if (password.length < 8) {
    return { error: "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร" };
  }

  const admin = createAdminClient();

  const { data: existing } = await admin.from("profiles").select("id").eq("username", username).maybeSingle();
  if (existing) {
    return { error: "มีชื่อผู้ใช้นี้อยู่แล้ว" };
  }

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: usernameToEmail(username),
    password,
    email_confirm: true,
  });

  if (createError || !created.user) {
    return { error: createError?.message ?? "สร้างผู้ใช้ไม่สำเร็จ" };
  }

  const { error: profileError } = await admin.from("profiles").insert({
    id: created.user.id,
    username,
    display_name: displayName,
    position: position || null,
    roles,
  });

  if (profileError) {
    await admin.auth.admin.deleteUser(created.user.id);
    return { error: profileError.message };
  }

  redirect("/admin/users");
}
