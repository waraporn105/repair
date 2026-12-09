import type { Stage, StageStatus } from "@/lib/workflow/stages";

function Circle({ stage, index }: { stage: Stage; index: number }) {
  const cls: string = stage.status === "pending" ? "" : stage.status;
  const num: string | number = stage.status === "done" ? "✓" : stage.status === "skip" ? "–" : index + 1;

  return (
    <div className={`step ${cls}`}>
      <div className="line" />
      <div className="circle">{num}</div>
      <div className="lbl">{stage.status === "skip" ? `${stage.label} (ข้าม)` : stage.label}</div>
    </div>
  );
}

export function TicketStepper({ stages }: { stages: Stage[] }) {
  return (
    <div className="card card-pad">
      <div className="stepper">
        {stages.map((stage, i) => (
          <Circle key={stage.key} stage={stage} index={i} />
        ))}
      </div>
    </div>
  );
}

export type { StageStatus };
