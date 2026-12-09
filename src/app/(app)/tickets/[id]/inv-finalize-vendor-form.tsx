"use client";

import { useActionState } from "react";
import { invFinalizeVendorAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function InvFinalizeVendorForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(invFinalizeVendorAction, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "กำลังปิดงาน..." : "ยืนยันเอกสารครบ ปิดงาน"}
      </button>
    </form>
  );
}
