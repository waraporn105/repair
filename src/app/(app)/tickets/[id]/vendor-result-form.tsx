"use client";

import { useActionState } from "react";
import { vendorReportResultAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function VendorResultForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(vendorReportResultAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div className="field">
        <label>ผลการซ่อมจากห้าง</label>
        <div className="flex flex-col" style={{ gap: 8 }}>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
            <input type="radio" name="vendor_result" value="REPAIRED" required /> ห้างแจ้งซ่อมได้
          </label>
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 400 }}>
            <input type="radio" name="vendor_result" value="NOT_REPAIRED" required /> ห้างแจ้งซ่อมไม่ได้
          </label>
        </div>
      </div>

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "กำลังบันทึก..." : "บันทึกผล"}
      </button>
    </form>
  );
}
