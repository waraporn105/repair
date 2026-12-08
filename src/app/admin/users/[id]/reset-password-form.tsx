"use client";

import { useActionState } from "react";
import { resetPasswordAction } from "./actions";

type ActionState = { error: string; success?: boolean };
const initial: ActionState = { error: "" };

export function ResetPasswordForm({ userId }: { userId: string }) {
  const [state, formAction, pending] = useActionState(resetPasswordAction, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="user_id" value={userId} />

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">รหัสผ่านใหม่ (อย่างน้อย 8 ตัวอักษร)</label>
        <input
          name="password"
          type="text"
          required
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}
      {state.success && (
        <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">
          ตั้งรหัสผ่านใหม่แล้ว — แจ้งรหัสนี้ให้ผู้ใช้ด้วยตัวเอง
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-slate-300 px-4 py-3 text-base font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        {pending ? "กำลังตั้งรหัส..." : "รีเซ็ตรหัสผ่าน"}
      </button>
    </form>
  );
}
