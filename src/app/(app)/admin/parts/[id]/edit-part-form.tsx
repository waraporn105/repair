"use client";

import { useActionState } from "react";
import { updatePartAction } from "./actions";
import type { Database } from "@/lib/supabase/types";

type Part = Database["public"]["Tables"]["parts_catalog"]["Row"];
type ActionState = { error: string; success?: boolean };
const initial: ActionState = { error: "" };

export function EditPartForm({ part }: { part: Part }) {
  const [state, formAction, pending] = useActionState(updatePartAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="part_id" value={part.id} />

      <div className="field">
        <label>ชื่ออะไหล่</label>
        <input name="name" defaultValue={part.name} required />
      </div>

      <div className="field">
        <label>หน่วยนับ</label>
        <input name="unit" defaultValue={part.unit} required />
      </div>

      <div className="field">
        <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
          <input type="checkbox" name="active" defaultChecked={part.active} />
          เปิดใช้งาน (ยกเลิกติ๊กเพื่อเลิกใช้ ไม่แสดงในฟอร์มของช่างอีกต่อไป)
        </label>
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
