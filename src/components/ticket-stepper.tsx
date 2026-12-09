import type { Stage, StageStatus } from "@/lib/workflow/stages";

const CIRCLE_STYLE: Record<StageStatus, string> = {
  done: "bg-emerald-600 text-white",
  current: "bg-blue-600 text-white ring-4 ring-blue-100",
  skip: "border-2 border-dashed border-slate-300 bg-white text-slate-300",
  pending: "border-2 border-slate-300 bg-white text-slate-400",
};

const LABEL_STYLE: Record<StageStatus, string> = {
  done: "text-emerald-700",
  current: "text-blue-700 font-semibold",
  skip: "text-slate-400 italic",
  pending: "text-slate-400",
};

function Circle({ stage, index }: { stage: Stage; index: number }) {
  return (
    <div className="flex w-20 shrink-0 flex-col items-center gap-1.5 text-center">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${CIRCLE_STYLE[stage.status]}`}
      >
        {stage.status === "done" ? "✓" : stage.status === "skip" ? "–" : index + 1}
      </div>
      <span className={`text-xs leading-tight ${LABEL_STYLE[stage.status]}`}>
        {stage.status === "skip" ? `${stage.label} (ข้าม)` : stage.label}
      </span>
    </div>
  );
}

export function TicketStepper({ stages }: { stages: Stage[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl bg-white p-4 shadow-sm">
      <div className="flex min-w-max items-start">
        {stages.map((stage, i) => (
          <div key={stage.key} className="flex items-start">
            <Circle stage={stage} index={i} />
            {i < stages.length - 1 && (
              <div
                className={`mt-[18px] h-0.5 w-10 shrink-0 ${
                  stage.status === "done" ? "bg-emerald-600" : "bg-slate-200"
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
