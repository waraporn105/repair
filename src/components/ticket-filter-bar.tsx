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
    <form method="get" className="card card-pad" style={{ marginBottom: 20 }}>
      <div className="grid-2">
        <div className="field">
          <label>ค้นหา</label>
          <input type="text" name="q" defaultValue={defaultValues.q} placeholder="เลขที่ใบงาน หรือ อุปกรณ์" />
        </div>

        <div className="field">
          <label>ขั้น</label>
          <select name="step" defaultValue={defaultValues.step}>
            <option value="">ทั้งหมด</option>
            {steps.map((step) => (
              <option key={step} value={step}>
                {STEP_LABELS[step]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field">
        <label>หน่วยงาน</label>
        <input type="text" name="department" defaultValue={defaultValues.department} placeholder="ชื่อหน่วยงาน" />
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        <button type="submit" className="btn btn-primary">
          ค้นหา
        </button>
        {hasFilter && (
          <a href="?" className="btn">
            ล้างตัวกรอง
          </a>
        )}
      </div>
    </form>
  );
}
