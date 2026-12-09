"use client";

import { useActionState } from "react";
import { createTicketAction } from "./actions";

const initialState: { error: string } = { error: "" };

export default function NewTicketPage() {
  const [state, formAction, pending] = useActionState(createTicketAction, initialState);

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>แจ้งซ่อม</h2>
          <div className="sub">กรอกข้อมูลอุปกรณ์และอาการที่ชำรุด ระบบจะออกเลขที่ใบงานให้อัตโนมัติ</div>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 480 }}>
        <form action={formAction} className="flex flex-col">
          <div className="field">
            <label htmlFor="department">หน่วยงาน</label>
            <input id="department" name="department" required />
          </div>

          <div className="field">
            <label htmlFor="contact_phone">เบอร์โทรติดต่อ</label>
            <input id="contact_phone" name="contact_phone" type="tel" placeholder="0XX-XXX-XXXX" required />
          </div>

          <div className="field">
            <label htmlFor="equipment_name">อุปกรณ์</label>
            <input id="equipment_name" name="equipment_name" required />
          </div>

          <div className="field">
            <label htmlFor="asset_no">เลขครุภัณฑ์ (ถ้ามี)</label>
            <input id="asset_no" name="asset_no" />
          </div>

          <div className="field">
            <label htmlFor="symptom">อาการที่ชำรุด</label>
            <textarea id="symptom" name="symptom" rows={3} required />
          </div>

          {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

          <button type="submit" disabled={pending} className="btn btn-primary">
            {pending ? "กำลังส่ง..." : "แจ้งซ่อม"}
          </button>
        </form>
      </div>
    </div>
  );
}
