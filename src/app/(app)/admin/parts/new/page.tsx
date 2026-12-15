"use client";

import { useActionState } from "react";
import { createPartAction } from "./actions";

const initialState: { error: string } = { error: "" };

export default function NewPartPage() {
  const [state, formAction, pending] = useActionState(createPartAction, initialState);

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>เพิ่มอะไหล่</h2>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 420 }}>
        <form action={formAction} className="flex flex-col">
          <div className="field">
            <label htmlFor="name">ชื่ออะไหล่</label>
            <input id="name" name="name" required />
          </div>

          <div className="field">
            <label htmlFor="unit">หน่วยนับ</label>
            <input id="unit" name="unit" placeholder="เช่น ชิ้น, ตลับ, เส้น" required />
          </div>

          {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "กำลังสร้าง..." : "เพิ่มอะไหล่"}
          </button>
        </form>
      </div>
    </div>
  );
}
