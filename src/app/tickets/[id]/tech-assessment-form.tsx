"use client";

import { useActionState, useState } from "react";
import { submitTechAssessmentAction } from "./actions";
import type { TicketPath } from "@/lib/supabase/types";
import { PATH_LABELS } from "@/lib/workflow/labels";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

type PartOption = { id: number; name: string; unit: string };

const PATHS: TicketPath[] = ["SELF_REPAIR", "SELF_REPAIR_PARTS", "VENDOR", "UNREPAIRABLE"];

export function TechAssessmentForm({
  ticketId,
  parts,
  defaultOpinion,
  defaultPath,
}: {
  ticketId: string;
  parts: PartOption[];
  defaultOpinion?: string;
  defaultPath?: TicketPath | null;
}) {
  const [state, formAction, pending] = useActionState(submitTechAssessmentAction, initial);
  const [path, setPath] = useState<TicketPath>(defaultPath ?? "SELF_REPAIR");

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="ticket_id" value={ticketId} />

      <div>
        <label className="mb-1 block text-base font-medium text-slate-700">ความเห็น / สาเหตุ</label>
        <textarea
          name="tech_opinion"
          rows={3}
          required
          defaultValue={defaultOpinion}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-2 block text-base font-medium text-slate-700">แนวทาง</label>
        <div className="flex flex-col gap-2">
          {PATHS.map((p) => (
            <label key={p} className="flex items-center gap-2 text-base text-slate-700">
              <input
                type="radio"
                name="path"
                value={p}
                checked={path === p}
                onChange={() => setPath(p)}
              />
              {PATH_LABELS[p]}
            </label>
          ))}
        </div>
      </div>

      {path === "SELF_REPAIR_PARTS" && (
        <div className="rounded-lg border border-slate-200 p-4">
          <p className="mb-2 text-sm font-medium text-slate-700">เลือกอะไหล่และจำนวน</p>
          <div className="flex flex-col gap-2">
            {parts.length === 0 && (
              <p className="text-sm text-slate-500">ยังไม่มีรายการอะไหล่ในระบบ</p>
            )}
            {parts.map((part) => (
              <div key={part.id} className="flex items-center gap-3">
                <span className="flex-1 text-sm text-slate-700">
                  {part.name} ({part.unit})
                </span>
                <input
                  type="number"
                  name="quantity"
                  min={0}
                  placeholder="จำนวน"
                  className="w-24 rounded-lg border border-slate-300 px-2 py-1 text-sm"
                />
                <input type="hidden" name="part_id" value={part.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {path === "UNREPAIRABLE" && (
        <div>
          <label className="mb-1 block text-base font-medium text-slate-700">สาเหตุที่ซ่อมไม่ได้</label>
          <textarea
            name="unrepairable_reason"
            rows={2}
            required
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-base focus:border-blue-500 focus:outline-none"
          />
        </div>
      )}

      {state.error && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-blue-600 px-4 py-3 text-base font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {pending ? "กำลังส่ง..." : "ส่งตรวจสอบ"}
      </button>
    </form>
  );
}
