"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "./actions";

type ActionState = { error: string; success?: boolean };
const initial: ActionState = { error: "" };

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="user_id" value={userId} />

      <div className="field">
        <label>รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)</label>
        <input name="password" type="text" required />
      </div>

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}
      {state.success && (
        <div className="note-box" style={{ background: "var(--success-soft)", color: "var(--success)", marginBottom: 14 }}>
          ตั้งรหัสผ่านใหม่แล้ว — แจ้งรหัสนี้ให้ผู้ใช้ด้วยตัวเอง
        </div>
      )}

      <button type="submit" disabled={pending} className="btn">
        {pending ? "กำลังตั้งรหัส..." : "รีเซ็ตรหัสผ่าน"}
      </button>
    </form>
  );
}
