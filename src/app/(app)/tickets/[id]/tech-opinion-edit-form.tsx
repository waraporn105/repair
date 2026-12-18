"use client";

import { useActionState, useState } from "react";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function TechOpinionEditForm({
  ticketId,
  techOpinion,
  action,
}: {
  ticketId: string;
  techOpinion: string;
  action: (state: ActionState, formData: FormData) => Promise<ActionState>;
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(action, initial);

  if (!editing) {
    return (
      <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>
        แก้ไขความเห็น
      </button>
    );
  }

  return (
    <form action={formAction} className="flex flex-col" style={{ marginTop: 8 }}>
      <input type="hidden" name="ticket_id" value={ticketId} />
      <textarea name="tech_opinion" rows={3} required defaultValue={techOpinion} />

      {state.error && <div className="note-box critical" style={{ marginTop: 8, marginBottom: 0 }}>{state.error}</div>}

      <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
        <button type="button" className="btn btn-sm" onClick={() => setEditing(false)} disabled={pending}>
          ยกเลิก
        </button>
        <button type="submit" className="btn btn-sm btn-primary" disabled={pending}>
          {pending ? "กำลังบันทึก..." : "บันทึก"}
        </button>
      </div>
    </form>
  );
}
