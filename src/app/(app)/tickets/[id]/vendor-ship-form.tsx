"use client";

import { useActionState } from "react";
import { vendorShipAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function VendorShipForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(vendorShipAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div className="field">
        <label>ชื่อห้าง/ร้าน/บริษัท</label>
        <input name="vendor_name" required />
      </div>

      <div className="field">
        <label>วันที่ส่ง</label>
        <input type="date" name="vendor_sent_at" />
      </div>

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "กำลังบันทึก..." : "บันทึกการส่งเครื่อง"}
      </button>
    </form>
  );
}
