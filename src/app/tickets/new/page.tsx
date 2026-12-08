"use client";

import { useActionState } from "react";
import { createTicketAction } from "./actions";

const initialState: { error: string } = { error: "" };

export default function NewTicketPage() {
  const [state, formAction, pending] = useActionState(createTicketAction, initialState);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-lg rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-bold text-slate-900">แจ้งซ่อม</h1>
        <p className="mb-6 text-sm text-slate-500">กรอกข้อมูลอุปกรณ์และอาการที่ชำรุด</p>

        <form action={formAction} className="flex flex-col gap-4">
          <div>
            <label htmlFor="department" className="mb-1 block text-base font-medium text-slate-700">
              หน่วยงาน
            </label>
            <input
              id="department"
              name="department"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="equipment_name" className="mb-1 block text-base font-medium text-slate-700">
              อุปกรณ์
            </label>
            <input
              id="equipment_name"
              name="equipment_name"
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="asset_no" className="mb-1 block text-base font-medium text-slate-700">
              เลขครุภัณฑ์ (ถ้ามี)
            </label>
            <input
              id="asset_no"
              name="asset_no"
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="symptom" className="mb-1 block text-base font-medium text-slate-700">
              อาการที่ชำรุด
            </label>
            <textarea
              id="symptom"
              name="symptom"
              rows={3}
              required
              className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
            />
          </div>

          {state.error && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="mt-2 rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {pending ? "กำลังส่ง..." : "แจ้งซ่อม"}
          </button>
        </form>
      </div>
    </div>
  );
}
