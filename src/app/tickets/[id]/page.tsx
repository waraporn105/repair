import { notFound } from "next/navigation";
import Link from "next/link";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/auth/current-user";
import { hasRole } from "@/lib/auth/roles";
import { ATTACHMENT_KIND_LABELS, PATH_LABELS, STEP_LABELS } from "@/lib/workflow/labels";
import { formatThaiDateTime } from "@/lib/workflow/date";
import { TechAssessmentForm } from "./tech-assessment-form";
import { DecisionForm } from "./decision-form";
import { InvDecisionForm } from "./inv-form";
import { VendorShipForm } from "./vendor-ship-form";
import { VendorResultForm } from "./vendor-result-form";
import { InvFinalizeVendorForm } from "./inv-finalize-vendor-form";
import { AttachmentUploadForm } from "./attachment-upload-form";
import { inspectorReviewAction, supervisorReviewAction } from "./actions";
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

  const { data: partsCatalog } = await supabase
    .from("parts_catalog")
    .select("id, name, unit")
    .eq("active", true)
    .order("name");

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      {toast && <PageToast key={tk ?? toast} message={toast} />}
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-900">ใบงาน {ticket.ticket_no}</h1>
              <p className="text-sm text-slate-500">{ticket.department}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-sm font-semibold text-blue-700">
                ตอนนี้รอ: {STEP_LABELS[ticket.current_step]}
              </span>
              <Link
                href={`/tickets/${ticket.id}/pdf`}
                target="_blank"
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                พิมพ์ใบส่งซ่อม
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-sm">
            <InfoRow label="ผู้แจ้ง">
              {requester?.display_name} {requester?.position ? `(${requester.position})` : ""}
            </InfoRow>
            <InfoRow label="อุปกรณ์">{ticket.equipment_name}</InfoRow>
            <InfoRow label="เลขครุภัณฑ์">{ticket.asset_no ?? "-"}</InfoRow>
            <InfoRow label="วันที่แจ้ง">{formatThaiDateTime(ticket.created_at)}</InfoRow>
            <InfoRow label="อาการ" span>
              {ticket.symptom}
            </InfoRow>

            {ticket.tech_opinion && (
              <InfoRow label="ความเห็นช่าง" span>
                {ticket.tech_opinion} {ticket.path && `· ${PATH_LABELS[ticket.path]}`}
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
          </dl>
        </div>

        <TicketStepper stages={getWorkflowStages(ticket.current_step, ticket.path)} />

        {ticket.reject_reason && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-800">
            <p className="font-semibold">ถูกตีกลับ:</p>
            <p>{ticket.reject_reason}</p>
          </div>
        )}

        {ticket.current_step === "AWAITING_TECH" && hasRole(roles, "TECH") && (
          <Section title="ลงความเห็นช่าง">
            <TechAssessmentForm
              ticketId={ticket.id}
              parts={partsCatalog ?? []}
              defaultOpinion={ticket.tech_opinion ?? ""}
              defaultPath={ticket.path}
            />
          </Section>
        )}

        {ticket.current_step === "AWAITING_INSPECTOR" && hasRole(roles, "INSPECTOR") && (
          <Section title="ตรวจความเห็นช่าง">
            <DecisionForm ticketId={ticket.id} action={inspectorReviewAction} approveLabel="อนุมัติ" />
          </Section>
        )}

        {ticket.current_step === "AWAITING_INV" && hasRole(roles, "INV") && ticket.path && (
          <Section title="ดำเนินการ INV">
            {ticket.path === "UNREPAIRABLE" && (
              <div className="mb-4 flex flex-col gap-2">
                {(["QUOTE", "SPEC", "REPORT"] as const).map((kind) => (
                  <div key={kind} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-slate-700">
                      {ATTACHMENT_KIND_LABELS[kind]}{" "}
                      {attachments?.some((a) => a.kind === kind) ? "✓" : ""}
                    </span>
                    <AttachmentUploadForm ticketId={ticket.id} kind={kind} />
                  </div>
                ))}
              </div>
            )}
            <InvDecisionForm ticketId={ticket.id} path={ticket.path} />
          </Section>
        )}

        {ticket.current_step === "AWAITING_SUPERVISOR" && hasRole(roles, "SUPERVISOR") && (
          <Section title={ticket.path === "VENDOR" ? "อนุมัติส่งห้าง" : "อนุมัติปิดงาน"}>
            <DecisionForm
              ticketId={ticket.id}
              action={supervisorReviewAction}
              approveLabel={ticket.path === "VENDOR" ? "อนุมัติให้ส่งห้าง" : "อนุมัติ ปิดงาน"}
            />
          </Section>
        )}

        {ticket.current_step === "AWAITING_VENDOR_SHIP" && hasRole(roles, "TECH") && (
          <Section title="บันทึกการส่งเครื่องให้ห้าง">
            <VendorShipForm ticketId={ticket.id} />
          </Section>
        )}

        {ticket.current_step === "AWAITING_VENDOR_RESULT" && hasRole(roles, "TECH") && (
          <Section title="บันทึกผลจากห้าง">
            <VendorResultForm ticketId={ticket.id} />
          </Section>
        )}

        {ticket.current_step === "AWAITING_INV_VENDOR_DOCS" && hasRole(roles, "INV") && (
          <Section title="แนบเอกสารตามผลห้าง">
            <div className="mb-4 flex flex-col gap-2">
              {(ticket.vendor_result === "REPAIRED" ? (["QUOTE"] as const) : (["SPEC", "REPORT"] as const)).map(
                (kind) => (
                  <div key={kind} className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm text-slate-700">
                      {ATTACHMENT_KIND_LABELS[kind]}{" "}
                      {attachments?.some((a) => a.kind === kind) ? "✓" : ""}
                    </span>
                    <AttachmentUploadForm ticketId={ticket.id} kind={kind} />
                  </div>
                ),
              )}
            </div>
            <InvFinalizeVendorForm ticketId={ticket.id} />
          </Section>
        )}

        <div className="rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-base font-bold text-slate-900">ประวัติการทำงาน</h2>
          <ol className="flex flex-col gap-3">
            {(history ?? []).map((h) => {
              const actor = h.actor_id ? actorMap.get(h.actor_id) : null;
              return (
                <li key={h.id} className="border-l-2 border-slate-200 pl-3 text-sm">
                  <p className="text-slate-900">
                    <span className="font-medium">{actor?.display_name ?? "ระบบ"}</span>
                    {actor?.position ? ` (${actor.position})` : ""} — {h.action}
                  </p>
                  {h.reason && <p className="text-red-700">เหตุผล: {h.reason}</p>}
                  <p className="text-slate-400">{formatThaiDateTime(h.created_at)}</p>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-white p-6 shadow-sm">
      <h2 className="mb-4 text-base font-bold text-slate-900">{title}</h2>
      {children}
    </div>
  );
}

function InfoRow({ label, span, children }: { label: string; span?: boolean; children: ReactNode }) {
  return (
    <div className={span ? "col-span-2" : undefined}>
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-slate-900">{children}</dd>
    </div>
  );
}
