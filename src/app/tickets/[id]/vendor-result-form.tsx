"use client";

import { useActionState } from "react";
import { vendorReportResultAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function VendorResultForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(vendorReportResultAction, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div className="flex flex-col gap-2">
        <label className="flex items-center gap-2 text-base text-slate-700">
          <input type="radio" name="vendor_result" value="REPAIRED" required /> ห้างแจ้งซ่อมได้
        </label>
        <label className="flex items-center gap-2 text-base text-slate-700">
          <input type="radio" name="vendor_result" value="NOT_REPAIRED" required /> ห้างแจ้งซ่อมไม่ได้
        </label>
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "กำลังบันทึก..." : "บันทึกผล"}
      </button>
    </form>
  );
}
