import type { TicketStep } from "@/lib/supabase/types";
import { STEP_LABELS } from "@/lib/workflow/labels";

export function TicketFilterBar({
  steps,
  defaultValues,
}: {
  steps: TicketStep[];
  defaultValues: { q: string; step: string; department: string };
}) {
  const hasFilter = defaultValues.q || defaultValues.step || defaultValues.department;

  return (
    <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-sm">
      <div className="flex-1 basis-48">
        <label className="mb-1 block text-sm font-medium text-slate-700">ค้นหา</label>
        <input
          type="text"
          name="q"
          defaultValue={defaultValues.q}
          placeholder="เลขที่ใบงาน หรือ อุปกรณ์"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="basis-48">
        <label className="mb-1 block text-sm font-medium text-slate-700">ขั้น</label>
        <select
          name="step"
          defaultValue={defaultValues.step}
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
        >
          <option value="">ทั้งหมด</option>
          {steps.map((step) => (
            <option key={step} value={step}>
              {STEP_LABELS[step]}
            </option>
          ))}
        </select>
      </div>

      <div className="basis-48">
        <label className="mb-1 block text-sm font-medium text-slate-700">หน่วยงาน</label>
        <input
          type="text"
          name="department"
          defaultValue={defaultValues.department}
          placeholder="ชื่อหน่วยงาน"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-base font-semibold text-white hover:bg-blue-700"
        >
          ค้นหา
        </button>
        {hasFilter && (
          <a
            href="?"
            className="rounded-lg border border-slate-300 px-4 py-2 text-base font-medium text-slate-700 hover:bg-slate-50"
          >
            ล้างตัวกรอง
          </a>
        )}
      </div>
    </form>
  );
}
