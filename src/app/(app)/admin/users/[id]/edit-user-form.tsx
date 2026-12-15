"use client";

import { useActionState } from "react";
import { updateUserAction } from "./actions";
import { ALL_ROLES, ROLE_LABELS } from "@/lib/auth/roles";
import type { Database } from "@/lib/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type ActionState = { error: string; success?: boolean };
const initial: ActionState = { error: "" };

export function EditUserForm({ user }: { user: Profile }) {
  const [state, formAction, pending] = useActionState(updateUserAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="user_id" value={user.id} />

      <div className="field">
        <label>ชื่อผู้ใช้ (login)</label>
        <input name="username" defaultValue={user.username} required />
      </div>

      <div className="field">
        <label>ชื่อ-นามสกุล</label>
        <input name="display_name" defaultValue={user.display_name} required />
      </div>

      <div className="field">
        <label>ตำแหน่ง</label>
        <input name="position" defaultValue={user.position ?? ""} />
      </div>

      <div className="field">
        <label>บทบาท</label>
        <div className="flex flex-col" style={{ gap: 6 }}>
          {ALL_ROLES.map((r) => (
            <label key={r} style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
              <input type="checkbox" name="roles" value={r} defaultChecked={user.roles.includes(r)} />{" "}
              {ROLE_LABELS[r]}
            </label>
          ))}
        </div>
      </div>

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}
      {state.success && (
        <div className="note-box" style={{ background: "var(--success-soft)", color: "var(--success)", marginBottom: 14 }}>
          บันทึกแล้ว
        </div>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "กำลังบันทึก..." : "บันทึก"}
      </button>
    </form>
  );
}
