"use client";

import { useActionState } from "react";
import { vendorShipAction } from "./actions";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

export function VendorShipForm({ ticketId }: { ticketId: string }) {
  const [state, formAction, pending] = useActionState(vendorShipAction, initial);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">ชื่อห้าง/ร้าน/บริษัท</label>
        <input
          name="vendor_name"
          required
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">วันที่ส่ง</label>
        <input
          type="date"
          name="vendor_sent_at"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "กำลังบันทึก..." : "บันทึกการส่งเครื่อง"}
      </button>
    </form>
  );
}
