import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import {
  ATTACHMENT_KIND_LABELS,
  EQUIPMENT_CATEGORY_LABELS,
  PATH_LABELS,
  PATH_META,
  REJECTOR_LABELS,
  STEP_LABELS,
  STEP_STATUS_CLASS,
} from "@/lib/workflow/labels";
import { formatThaiDateTime } from "@/lib/workflow/date";
import type { TicketStep } from "@/lib/supabase/types";

// ช่างแก้ไขความเห็นได้จนถึงก่อนหัวหน้าตัดสินใจ (อนุมัติ/ตีกลับ) เท่านั้น — ต้องตรงกับ
// เงื่อนไขใน update_tech_opinion() ที่ supabase/migrations/0006_tech_opinion_edit.sql
const TECH_OPINION_EDITABLE_STEPS: TicketStep[] = [
  "AWAITING_TECH",
  "AWAITING_INSPECTOR",
  "AWAITING_INV",
  "AWAITING_SUPERVISOR",
];
import { TechAssessmentForm } from "./tech-assessment-form";
import { DecisionForm } from "./decision-form";
import { InvDecisionForm } from "./inv-form";
import { VendorShipForm } from "./vendor-ship-form";
import { VendorResultForm } from "./vendor-result-form";
import { InvFinalizeVendorForm } from "./inv-finalize-vendor-form";
import { AttachmentUploadForm } from "./attachment-upload-form";
import { TechOpinionEditForm } from "./tech-opinion-edit-form";
import { inspectorReviewAction, supervisorReviewAction, updateTechOpinionAction } from "./actions";
import { PageToast } from "@/components/page-toast";
import { TicketStepper } from "@/components/ticket-stepper";
import { getWorkflowStages } from "@/lib/workflow/stages";

export default async function TicketDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ toast?: string; tk?: string }>;
}) {
  const { id } = await params;
  const { toast, tk } = await searchParams;
  const supabase = await createClient();
  const profile = await getCurrentProfile();
  const roles = profile?.roles ?? [];

  const { data: ticket } = await supabase.from("tickets").select("*").eq("id", id).single();
  if (!ticket) notFound();

  const { data: requester } = await supabase
    .from("profiles")
    .select("display_name, position")
    .eq("id", ticket.requester_id)
    .single();

  const { data: history } = await supabase
    .from("ticket_history")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  const actorIds = Array.from(
    new Set((history ?? []).map((h) => h.actor_id).filter((x): x is string => !!x)),
  );
  const { data: actors } = actorIds.length
    ? await supabase.from("profiles").select("id, display_name, position").in("id", actorIds)
    : { data: [] as { id: string; display_name: string; position: string | null }[] };
  const actorMap = new Map((actors ?? []).map((a) => [a.id, a]));

  const { data: ticketPartsRaw } = await supabase
    .from("ticket_parts")
    .select("part_id, quantity")
    .eq("ticket_id", id);

  const partIds = (ticketPartsRaw ?? []).map((tp) => tp.part_id);
  const { data: partsForTicket } = partIds.length
    ? await supabase.from("parts_catalog").select("id, name, unit").in("id", partIds)
    : { data: [] as { id: number; name: string; unit: string }[] };
  const partMap = new Map((partsForTicket ?? []).map((p) => [p.id, p]));
  const ticketParts = (ticketPartsRaw ?? []).map((tp) => ({
    quantity: tp.quantity,
    part: partMap.get(tp.part_id),
  }));

  const { data: attachments } = await supabase
    .from("attachments")
    .select("*")
    .eq("ticket_id", id)
    .order("created_at", { ascending: true });

  const photoAttachments = (attachments ?? []).filter((a) => a.kind === "PHOTO");
  const photoUrls = await Promise.all(
    photoAttachments.map(async (a) => {
      const { data } = await supabase.storage.from("attachments").createSignedUrl(a.storage_path, 3600);
      return { id: a.id, url: data?.signedUrl ?? null };
    }),
  );

  const { data: partsCatalog } = await supabase
    .from("parts_catalog")
    .select("id, name, unit")
    .eq("active", true)
    .order("name");

  const pathMeta = ticket.path ? PATH_META[ticket.path] : null;

  const lastHistory = (history ?? [])[(history ?? []).length - 1];
  const rejectedByLabel =
    ticket.reject_reason && lastHistory?.action === "ตีกลับ" && lastHistory.from_step
      ? REJECTOR_LABELS[lastHistory.from_step]
      : undefined;

  const previousParts = ticketParts
    .filter((tp) => tp.part)
    .map((tp) => ({ part_id: tp.part!.id, quantity: tp.quantity }));

  return (
    <div>
      {toast && <PageToast key={tk ?? toast} message={toast} />}

      <div className="crumb">
        <Link href="/tasks">งานที่รอฉัน</Link> / {ticket.ticket_no}
      </div>

      <div className="page-head">
        <div>
          <h2>{ticket.equipment_name}</h2>
          <div className="sub">
            {ticket.ticket_no} · {ticket.department} · แจ้งเมื่อ {formatThaiDateTime(ticket.created_at)}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span className={`pill ${STEP_STATUS_CLASS[ticket.current_step]}`}>
            ตอนนี้รอ: {STEP_LABELS[ticket.current_step]}
          </span>
          {pathMeta && (
            <span className="path-badge">
              <span className="path-chip" style={{ background: pathMeta.color }}>
                {pathMeta.letter}
              </span>
              {PATH_LABELS[ticket.path!]}
            </span>
          )}
          <Link href={`/tickets/${ticket.id}/pdf`} target="_blank" className="btn btn-sm">
            พิมพ์ใบส่งซ่อม
          </Link>
        </div>
      </div>

      <TicketStepper stages={getWorkflowStages(ticket.current_step, ticket.path)} />

      {ticket.reject_reason && (
        <div className="note-box critical" style={{ marginBottom: 20 }}>
          <div>
            <b>ถูกตีกลับ{rejectedByLabel ? `โดย${rejectedByLabel}` : ""}:</b> {ticket.reject_reason}
          </div>
        </div>
      )}

      <div className="two-col">
        <div>
          <div className="card card-pad">
            <div className="section-title">รายละเอียดที่แจ้ง</div>
            <div className="grid-2">
              <InfoRow label="ผู้แจ้ง">
                {requester?.display_name} {requester?.position ? `(${requester.position})` : ""}
              </InfoRow>
              <InfoRow label="เบอร์โทรติดต่อ">{ticket.contact_phone ?? "-"}</InfoRow>
              <InfoRow label="ประเภทอุปกรณ์">
                {ticket.equipment_category ? EQUIPMENT_CATEGORY_LABELS[ticket.equipment_category] : "-"}
              </InfoRow>
              <InfoRow label="อุปกรณ์">{ticket.equipment_name}</InfoRow>
              <InfoRow label="เลขครุภัณฑ์">{ticket.asset_no ?? "-"}</InfoRow>
              <InfoRow label="วันที่แจ้ง">{formatThaiDateTime(ticket.created_at)}</InfoRow>
              <InfoRow label="อาการ" span>
                {ticket.symptom}
              </InfoRow>

              {ticket.tech_opinion && (
                <InfoRow label="ความเห็นช่าง" span>
                  {ticket.tech_opinion}
                  {hasRole(roles, "TECH") && TECH_OPINION_EDITABLE_STEPS.includes(ticket.current_step) && (
                    <TechOpinionEditForm
                      ticketId={ticket.id}
                      techOpinion={ticket.tech_opinion}
                      action={updateTechOpinionAction}
                    />
                  )}
                </InfoRow>
              )}

              {ticketParts.length > 0 && (
                <InfoRow label="อะไหล่ที่ใช้" span>
                  {ticketParts.map((tp, i) => (
                    <div key={i}>
                      {tp.part?.name} · {tp.quantity} {tp.part?.unit}
                    </div>
                  ))}
                </InfoRow>
              )}

              {ticket.inv_requisition_no && (
                <InfoRow label="เลขที่ใบเบิก">{ticket.inv_requisition_no}</InfoRow>
              )}

              {ticket.unrepairable_reason && (
                <InfoRow label="สาเหตุที่ซ่อมไม่ได้" span>
                  {ticket.unrepairable_reason}
                </InfoRow>
              )}

              {ticket.vendor_name && <InfoRow label="ห้าง/ร้าน">{ticket.vendor_name}</InfoRow>}

              {ticket.vendor_result && (
                <InfoRow label="ผลห้าง">
                  {ticket.vendor_result === "REPAIRED" ? "ซ่อมได้" : "ซ่อมไม่ได้"}
                </InfoRow>
              )}

              {photoUrls.length > 0 && (
                <InfoRow label="รูปภาพที่แนบ" span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {photoUrls.map((p) =>
                      p.url ? (
                        <a key={p.id} href={p.url} target="_blank" rel="noreferrer">
                          <img
                            src={p.url}
                            alt="รูปภาพที่แนบ"
                            style={{
                              width: 96,
                              height: 96,
                              objectFit: "cover",
                              borderRadius: 8,
                              border: "1px solid var(--border)",
                            }}
                          />
                        </a>
                      ) : null,
                    )}
                  </div>
                </InfoRow>
              )}
            </div>

            {ticket.current_step === "AWAITING_TECH" && hasRole(roles, "TECH") && (
              <>
                <div className="section-title">ลงความเห็นช่าง</div>
                <TechAssessmentForm
                  ticketId={ticket.id}
                  parts={partsCatalog ?? []}
                  defaultOpinion={ticket.tech_opinion ?? ""}
                  defaultPath={ticket.path}
                  defaultUnrepairableReason={ticket.unrepairable_reason ?? ""}
                  defaultParts={previousParts}
                />
              </>
            )}

            {ticket.current_step === "AWAITING_INSPECTOR" && hasRole(roles, "INSPECTOR") && (
              <>
                <div className="section-title">ตรวจความเห็นช่าง</div>
                <DecisionForm ticketId={ticket.id} action={inspectorReviewAction} approveLabel="อนุมัติ" />
              </>
            )}

            {ticket.current_step === "AWAITING_INV" && hasRole(roles, "INV") && ticket.path && (
              <>
                <div className="section-title">ดำเนินการ INV</div>
                {ticket.path === "UNREPAIRABLE" && (
                  <div className="doc-list">
                    {(["QUOTE", "SPEC", "REPORT"] as const).map((kind) => (
                      <div key={kind} className={`doc-item ${attachments?.some((a) => a.kind === kind) ? "attached" : ""}`}>
                        <span>
                          {ATTACHMENT_KIND_LABELS[kind]} {attachments?.some((a) => a.kind === kind) ? "✓" : ""}
                        </span>
                        <AttachmentUploadForm ticketId={ticket.id} kind={kind} />
                      </div>
                    ))}
                  </div>
                )}
                <InvDecisionForm ticketId={ticket.id} path={ticket.path} />
              </>
            )}

            {ticket.current_step === "AWAITING_SUPERVISOR" && hasRole(roles, "SUPERVISOR") && (
              <>
                <div className="section-title">{ticket.path === "VENDOR" ? "อนุมัติส่งห้าง" : "อนุมัติปิดงาน"}</div>
                <DecisionForm
                  ticketId={ticket.id}
                  action={supervisorReviewAction}
                  approveLabel={ticket.path === "VENDOR" ? "อนุมัติให้ส่งห้าง" : "อนุมัติ ปิดงาน"}
                />
              </>
            )}

            {ticket.current_step === "AWAITING_VENDOR_SHIP" && hasRole(roles, "TECH") && (
              <>
                <div className="section-title">บันทึกการส่งเครื่องให้ห้าง</div>
                <VendorShipForm ticketId={ticket.id} />
              </>
            )}

            {ticket.current_step === "AWAITING_VENDOR_RESULT" && hasRole(roles, "TECH") && (
              <>
                <div className="section-title">บันทึกผลจากห้าง</div>
                <VendorResultForm ticketId={ticket.id} />
              </>
            )}

            {ticket.current_step === "AWAITING_INV_VENDOR_DOCS" && hasRole(roles, "INV") && (
              <>
                <div className="section-title">แนบเอกสารตามผลห้าง</div>
                <div className="doc-list">
                  {(ticket.vendor_result === "REPAIRED" ? (["QUOTE"] as const) : (["SPEC", "REPORT"] as const)).map(
                    (kind) => (
                      <div key={kind} className={`doc-item ${attachments?.some((a) => a.kind === kind) ? "attached" : ""}`}>
                        <span>
                          {ATTACHMENT_KIND_LABELS[kind]} {attachments?.some((a) => a.kind === kind) ? "✓" : ""}
                        </span>
                        <AttachmentUploadForm ticketId={ticket.id} kind={kind} />
                      </div>
                    ),
                  )}
                </div>
                <InvFinalizeVendorForm ticketId={ticket.id} />
              </>
            )}
          </div>
        </div>

        <div>
          <div className="card card-pad">
            <div className="section-title">ประวัติการดำเนินงาน</div>
            <div className="history">
              {(history ?? []).map((h) => {
                const actor = h.actor_id ? actorMap.get(h.actor_id) : null;
                return (
                  <div key={h.id} className="hist-item">
                    <div className={`hist-dot ${h.reason ? "critical" : ""}`} />
                    <div className="hist-body">
                      <b>
                        {actor?.display_name ?? "ระบบ"}
                        {actor?.position ? ` (${actor.position})` : ""}
                      </b>
                      <div className="when">{formatThaiDateTime(h.created_at)}</div>
                      <div className="note">
                        {h.action}
                        {h.reason && (
                          <>
                            <br />
                            เหตุผล: {h.reason}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, span, children }: { label: string; span?: boolean; children: ReactNode }) {
  return (
    <div style={span ? { gridColumn: "1 / -1" } : undefined}>
      <div className="job-meta">{label}</div>
      <div>{children}</div>
    </div>
  );
}
