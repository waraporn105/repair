"use client";

import { useActionState } from "react";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function DecisionForm({
  ticketId,
  action,
  approveLabel,
}: {
  ticketId: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
  approveLabel: string;
}) {
  const [state, formAction, pending] = useActionState(action, initial);

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />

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
          {approveLabel}
        </button>
      </div>
    </form>
  );
}
