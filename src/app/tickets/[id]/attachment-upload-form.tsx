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
    <form action={formAction} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <input type="hidden" name="kind" value={kind} />
      <input
        type="file"
        name="file"
        accept="application/pdf,image/png,image/jpeg,image/webp"
        required
        className="text-sm"
      />
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
      >
        {pending ? "กำลังแนบ..." : `แนบ${ATTACHMENT_KIND_LABELS[kind]}`}
      </button>
      {state.error && <span className="text-sm text-red-700">{state.error}</span>}
    </form>
  );
}
