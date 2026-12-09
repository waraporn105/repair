"use client";

import { useActionState } from "react";
import { invReviewAction } from "./actions";
import type { TicketPath } from "@/lib/supabase/types";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function InvDecisionForm({ ticketId, path }: { ticketId: string; path: TicketPath }) {
  const [state, formAction, pending] = useActionState(invReviewAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />

      {path === "SELF_REPAIR_PARTS" && (
        <div className="field">
          <label>เลขที่ใบเบิก</label>
          <input name="inv_requisition_no" />
        </div>
      )}

      <div className="field">
        <label>เหตุผล (กรณีตีกลับ)</label>
        <textarea name="reject_reason" rows={3} />
      </div>

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

      <div style={{ display: "flex", gap: 10 }}>
        <button type="submit" name="decision" value="reject" disabled={pending} className="btn btn-critical" style={{ flex: 1 }}>
          ตีกลับ
        </button>
        <button type="submit" name="decision" value="approve" disabled={pending} className="btn btn-primary" style={{ flex: 1 }}>
          {path === "UNREPAIRABLE" ? "ยืนยัน (เอกสารครบแล้ว)" : "ส่งหัวหน้า"}
        </button>
      </div>
    </form>
  );
}
