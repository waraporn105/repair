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
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">เหตุผล (กรณีตีกลับ)</label>
        <textarea
          name="reject_reason"
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          name="decision"
          value="reject"
          disabled={pending}
          className="flex-1 rounded-lg border border-red-300 px-4 py-3 text-base font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
        >
          ตีกลับ
        </button>
        <button
          type="submit"
          name="decision"
          value="approve"
          disabled={pending}
          className="flex-1 rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {approveLabel}
        </button>
      </div>
    </form>
  );
}
