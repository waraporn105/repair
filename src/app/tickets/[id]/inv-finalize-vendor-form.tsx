"use client";

import { useActionState } from "react";
import { invFinalizeVendorAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function InvFinalizeVendorForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(invFinalizeVendorAction, initial);

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="ticket_id" value={ticketId} />

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "กำลังปิดงาน..." : "ยืนยันเอกสารครบ ปิดงาน"}
      </button>
    </form>
  );
}
