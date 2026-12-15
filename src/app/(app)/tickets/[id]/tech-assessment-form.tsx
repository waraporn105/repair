"use client";

import { useActionState, useState } from "react";
import { submitTechAssessmentAction } from "./actions";
import type { TicketPath } from "@/lib/supabase/types";
import { PATH_LABELS, PATH_META } from "@/lib/workflow/labels";

type ActionState = { error: string };
const initial: ActionState = { error: "" };

type PartOption = { id: number; name: string; unit: string };

const PATHS: TicketPath[] = ["SELF_REPAIR", "SELF_REPAIR_PARTS", "VENDOR", "UNREPAIRABLE"];

export function TechAssessmentForm({
  ticketId,
  parts,
  defaultOpinion,
  defaultPath,
  defaultUnrepairableReason,
  defaultParts,
}: {
  ticketId: string;
  parts: PartOption[];
  defaultOpinion?: string;
  defaultPath?: TicketPath | null;
  defaultUnrepairableReason?: string;
  defaultParts?: { part_id: number; quantity: number }[];
}) {
  const [state, formAction, pending] = useActionState(submitTechAssessmentAction, initial);
  const [path, setPath] = useState<TicketPath>(defaultPath ?? "SELF_REPAIR");
  const defaultQtyByPart = new Map((defaultParts ?? []).map((p) => [p.part_id, p.quantity]));

  return (
    <form action={formAction} className="flex flex-col">
      <input type="hidden" name="ticket_id" value={ticketId} />
      <input type="hidden" name="path" value={path} />

      <div className="field">
        <label>ความเห็น / สาเหตุ</label>
        <textarea name="tech_opinion" rows={3} required defaultValue={defaultOpinion} />
      </div>

      <div className="field">
        <label>เลือกเส้นทาง (1 ใน 4)</label>
        <div className="path-grid">
          {PATHS.map((p) => {
            const meta = PATH_META[p];
            return (
              <div
                key={p}
                className={`path-card ${path === p ? "selected" : ""}`}
                onClick={() => setPath(p)}
                role="button"
                tabIndex={0}
              >
                <div className="top">
                  <span className="path-chip" style={{ background: meta.color }}>
                    {meta.letter}
                  </span>
                  <span className="title">{PATH_LABELS[p]}</span>
                </div>
                <div className="desc">{meta.desc}</div>
              </div>
            );
          })}
        </div>
      </div>

      {path === "SELF_REPAIR_PARTS" && (
        <div className="field">
          <label>เลือกอะไหล่และจำนวน</label>
          <div className="flex flex-col" style={{ gap: 8 }}>
            {parts.length === 0 && <p className="job-meta">ยังไม่มีรายการอะไหล่ในระบบ</p>}
            {parts.map((part) => (
              <div key={part.id} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className="job-meta" style={{ flex: 1 }}>
                  {part.name} ({part.unit})
                </span>
                <input
                  type="number"
                  name="quantity"
                  min={0}
                  placeholder="จำนวน"
                  defaultValue={defaultQtyByPart.get(part.id) ?? ""}
                  style={{ width: 96 }}
                />
                <input type="hidden" name="part_id" value={part.id} />
              </div>
            ))}
          </div>
        </div>
      )}

      {path === "UNREPAIRABLE" && (
        <div className="field">
          <label>สาเหตุที่ซ่อมไม่ได้</label>
          <textarea name="unrepairable_reason" rows={2} required defaultValue={defaultUnrepairableReason} />
        </div>
      )}

      {state.error && <div className="note-box critical" style={{ marginBottom: 14 }}>{state.error}</div>}

      <button type="submit" disabled={pending} className="btn btn-primary">
        {pending ? "กำลังส่ง..." : "ส่งตรวจสอบ"}
      </button>
    </form>
  );
}
