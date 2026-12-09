"use client";

import { useActionState } from "react";
import { uploadAttachmentAction } from "./actions";
import type { AttachmentKind } from "@/lib/supabase/types";
import { ATTACHMENT_KIND_LABELS } from "@/lib/workflow/labels";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function AttachmentUploadForm({ ticketId, kind }: { ticketId: string; kind: AttachmentKind }) {
  const [state, formAction, pending] = useActionState(uploadAttachmentAction, initial);

  return (
    <form action={formAction} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
      <input type="hidden" name="ticket_id" value={ticketId} />
      <input type="hidden" name="kind" value={kind} />
      <input
        type="file"
        name="file"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        required
        style={{ width: "auto", fontSize: 12.5 }}
      />
      <button type="submit" disabled={pending} className="btn btn-sm">
        {pending ? "กำลังแนบ..." : `แนบ${ATTACHMENT_KIND_LABELS[kind]}`}
      </button>
      {state.error && <span style={{ color: "var(--critical)", fontSize: 12.5 }}>{state.error}</span>}
    </form>
  );
}
