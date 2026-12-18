"use client";

import { Suspense, useActionState } from "react";
import { useSearchParams } from "next/navigation";
import { createTicketAction } from "./actions";
import { EQUIPMENT_CATEGORY_LABELS } from "@/lib/workflow/labels";
// เตรียมไว้ใช้ภายหลัง: import { DEPARTMENTS } from "@/lib/workflow/labels";
import type { EquipmentCategory } from "@/lib/supabase/types";

const initialState: { error: string } = { error: "" };

function NewTicketForm() {
  const categoryParam = useSearchParams().get("category") as EquipmentCategory | null;
  const [state, formAction, pending] = useActionState(createTicketAction, initialState);

  return (
    <div>
      <div className="page-head">
        <div>
          <h2>แจ้งซ่อม</h2>
          <div className="sub">กรอกข้อมูลอุปกรณ์และอาการที่ชำรุด ระบบจะออกเลขที่ใบงานให้อัตโนมัติ</div>
        </div>
      </div>

      <div className="card card-pad" style={{ maxWidth: 480, margin: "0 auto" }}>
        <form action={formAction} className="flex flex-col">
          <div className="field">
            <label htmlFor="department">หน่วยงาน</label>
            <input id="department" name="department" required />
            {/*
            ยังไม่เปิดใช้ dropdown เลือกหน่วยงาน รอรายชื่อหน่วยงานจริงก่อน
            พร้อมสลับกลับได้ทันที: ลบ input ด้านบน เอา comment block นี้ออก
            แล้วเปิด import DEPARTMENTS ด้านบนไฟล์กลับมา

            <select id="department" name="department" defaultValue="" required>
              <option value="" disabled>-- เลือกหน่วยงาน --</option>
              {DEPARTMENTS.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
            */}
          </div>

          <div className="field">
            <label htmlFor="contact_phone">เบอร์โทรติดต่อ</label>
            <input id="contact_phone" name="contact_phone" type="tel" placeholder="0XX-XXX-XXXX" required />
          </div>

          <div className="field">
            <label htmlFor="equipment_category">ประเภทอุปกรณ์</label>
            <select id="equipment_category" name="equipment_category" defaultValue={categoryParam ?? ""} required>
              <option value="" disabled>
                -- เลือกประเภท --
              </option>
              {Object.entries(EQUIPMENT_CATEGORY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="equipment_name">อุปกรณ์</label>
            <input
              id="equipment_name"
              name="equipment_name"
              placeholder="เช่น เครื่องพิมพ์ Canon LBP6030"
              required
            />
          </div>

          <div className="field">
            <label htmlFor="asset_no">เลขครุภัณฑ์ (ถ้ามี)</label>
            <input id="asset_no" name="asset_no" />
          </div>

          <div className="field">
            <label htmlFor="symptom">อาการที่ชำรุด</label>
            <textarea id="symptom" name="symptom" rows={3} required />
          </div>

          <div className="field">
            <label htmlFor="photos">แนบรูปภาพ (ถ้ามี)</label>
            <input id="photos" name="photos" type="file" accept="image/png,image/jpeg,image/webp" multiple />
            <div className="hint">แนบได้สูงสุด 5 รูป รูปละไม่เกิน 10MB</div>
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

export default function NewTicketPage() {
  return (
    <Suspense fallback={null}>
      <NewTicketForm />
    </Suspense>
  );
}
