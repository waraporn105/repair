"use client";

import { useActionState } from "react";
import { createUserAction } from "./actions";
import { ALL_ROLES, ROLE_LABELS } from "@/lib/auth/roles";

const initialState: { error: string } = { error: "" };

export default function NewUserPage() {
  const [state, formAction, pending] = useActionState(createUserAction, initialState);

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>เพิ่มผู้ใช้ใหม่</h2>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 440 }}>
        <form action={formAction} className="flex flex-col">
          <div className="field">
            <label htmlFor="username">ชื่อผู้ใช้ (login)</label>
            <input id="username" name="username" required />
          </div>

          <div className="field">
            <label htmlFor="display_name">ชื่อ-นามสกุล</label>
            <input id="display_name" name="display_name" required />
          </div>

          <div className="field">
            <label htmlFor="position">ตำแหน่ง</label>
            <input id="position" name="position" />
          </div>

          <div className="field">
            <label htmlFor="password">รหัสผ่านเริ่มต้น (อย่างน้อย 8 ตัวอักษร)</label>
            <input id="password" name="password" type="text" required />
          </div>

          <div className="field">
            <label>บทบาท</label>
            <div className="flex flex-col" style={{ gap: 6 }}>
              {ALL_ROLES.map((r) => (
                <label key={r} style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
                  <input type="checkbox" name="roles" value={r} /> {ROLE_LABELS[r]}
                </label>
              ))}
            </div>
          </div>

          {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "กำลังสร้าง..." : "สร้างผู้ใช้"}
          </button>
        </form>
      </div>
    </div>
  );
}
