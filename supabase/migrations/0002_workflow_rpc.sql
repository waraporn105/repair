-- ระบบแจ้งซ่อม IT โรงพยาบาลอุตรดิตถ์ — stage 2: workflow engine (RPC functions)
--
-- ทุกการเปลี่ยนสถานะของ tickets ต้องผ่านฟังก์ชันในไฟล์นี้เท่านั้น (SECURITY DEFINER)
-- เพื่อบังคับ role+step ก่อนเปลี่ยนสถานะทุกครั้ง และบันทึก ticket_history แบบ atomic เสมอ
-- (ไม่มี policy update ตรงๆ บน tickets ตามที่ตั้งใจไว้ตั้งแต่ 0001_init.sql)
--
-- state machine (ตรงกับ ticket_step enum ทั้ง 8 ค่า):
--
--   AWAITING_TECH --submit_tech_assessment--> AWAITING_INSPECTOR
--   AWAITING_INSPECTOR --inspector_review(reject)--> AWAITING_TECH
--   AWAITING_INSPECTOR --inspector_review(approve, path=SELF_REPAIR/VENDOR)--> AWAITING_SUPERVISOR
--   AWAITING_INSPECTOR --inspector_review(approve, path=SELF_REPAIR_PARTS/UNREPAIRABLE)--> AWAITING_INV
--   AWAITING_INV --inv_review(reject)--> AWAITING_TECH
--   AWAITING_INV --inv_review(approve)--> AWAITING_SUPERVISOR
--   AWAITING_SUPERVISOR --supervisor_review(reject)--> AWAITING_TECH
--   AWAITING_SUPERVISOR --supervisor_review(approve, path<>VENDOR)--> CLOSED
--   AWAITING_SUPERVISOR --supervisor_review(approve, path=VENDOR)--> AWAITING_VENDOR_SHIP
--   AWAITING_VENDOR_SHIP --vendor_ship--> AWAITING_VENDOR_RESULT
--   AWAITING_VENDOR_RESULT --vendor_report_result--> AWAITING_INV_VENDOR_DOCS
--   AWAITING_INV_VENDOR_DOCS --inv_finalize_vendor--> CLOSED
--
-- ตีกลับ (reject) กลับไป AWAITING_TECH เสมอ ต้องมีเหตุผลเสมอ ช่างแก้แล้วส่งใหม่ผ่าน
-- submit_tech_assessment ตัวเดิม (เดินตามทางเดิมอีกรอบ ตามที่โจทย์ระบุ)

-- ---------------------------------------------------------------------------
-- helper: บันทึกประวัติ — ใช้เฉพาะภายในฟังก์ชันอื่นในไฟล์นี้ (ไม่ grant ให้ client เรียกตรง)
-- ---------------------------------------------------------------------------

create function public._log_history(
  p_ticket_id uuid,
  p_action text,
  p_from_step public.ticket_step,
  p_to_step public.ticket_step,
  p_reason text default null
) returns void
language sql
security definer
set search_path = public
as $$
  insert into public.ticket_history (ticket_id, actor_id, action, from_step, to_step, reason)
  values (p_ticket_id, auth.uid(), p_action, p_from_step, p_to_step, p_reason);
$$;

revoke all on function public._log_history(uuid, text, public.ticket_step, public.ticket_step, text) from public;

-- ---------------------------------------------------------------------------
-- 1) ผู้เบิก แจ้งซ่อม → ได้เลขที่ใบงาน
-- ---------------------------------------------------------------------------

create function public.create_ticket(
  p_department text,
  p_equipment_name text,
  p_symptom text,
  p_asset_no text default null
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
begin
  if auth.uid() is null then
    raise exception 'ต้องเข้าสู่ระบบก่อน';
  end if;

  if trim(coalesce(p_department, '')) = '' then
    raise exception 'กรุณาระบุหน่วยงาน';
  end if;
  if trim(coalesce(p_equipment_name, '')) = '' then
    raise exception 'กรุณาระบุอุปกรณ์';
  end if;
  if trim(coalesce(p_symptom, '')) = '' then
    raise exception 'กรุณาระบุอาการที่ชำรุด';
  end if;

  insert into public.tickets (requester_id, department, equipment_name, asset_no, symptom)
  values (auth.uid(), trim(p_department), trim(p_equipment_name), nullif(trim(p_asset_no), ''), trim(p_symptom))
  returning * into v_ticket;

  perform public._log_history(v_ticket.id, 'แจ้งซ่อม', null, 'AWAITING_TECH');

  return v_ticket;
end;
$$;

revoke all on function public.create_ticket(text, text, text, text) from public;
grant execute on function public.create_ticket(text, text, text, text) to authenticated;

-- ticket ทุกใบต้องสร้างผ่าน RPC นี้เท่านั้น เพื่อให้ ticket_history มี entry แรกเสมอ
-- (ticket_history ไม่มี insert policy ให้ client เขียนตรง — เขียนได้จากใน SECURITY DEFINER เท่านั้น)
drop policy if exists tickets_insert_own on public.tickets;

-- ---------------------------------------------------------------------------
-- 2) ช่าง ตรวจเครื่อง ลงความเห็น เลือกแนวทาง (ก/ข/ค/ง) — ใช้ซ้ำตอนแก้ไขหลังถูกตีกลับด้วย
-- p_parts: jsonb array ของ {"part_id": number, "quantity": number} — ใช้เฉพาะ SELF_REPAIR_PARTS
-- ---------------------------------------------------------------------------

create function public.submit_tech_assessment(
  p_ticket_id uuid,
  p_path public.ticket_path,
  p_tech_opinion text,
  p_unrepairable_reason text default null,
  p_parts jsonb default '[]'::jsonb
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
  v_part jsonb;
  v_part_id bigint;
  v_qty integer;
begin
  if not public.has_role('TECH') then
    raise exception 'เฉพาะช่างเท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_TECH' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นของช่าง';
  end if;

  if trim(coalesce(p_tech_opinion, '')) = '' then
    raise exception 'กรุณาระบุความเห็น/สาเหตุ';
  end if;

  if p_path = 'UNREPAIRABLE' and trim(coalesce(p_unrepairable_reason, '')) = '' then
    raise exception 'กรุณาระบุสาเหตุที่ซ่อมไม่ได้';
  end if;

  if p_path = 'SELF_REPAIR_PARTS' and jsonb_array_length(coalesce(p_parts, '[]'::jsonb)) = 0 then
    raise exception 'กรุณาเลือกอะไหล่อย่างน้อย 1 รายการ';
  end if;

  -- ล้างอะไหล่เดิม เผื่อเป็นการแก้ไขส่งใหม่หลังถูกตีกลับ
  delete from public.ticket_parts where ticket_id = p_ticket_id;

  if p_path = 'SELF_REPAIR_PARTS' then
    for v_part in select * from jsonb_array_elements(p_parts)
    loop
      v_part_id := (v_part->>'part_id')::bigint;
      v_qty := (v_part->>'quantity')::integer;

      if v_part_id is null then
        raise exception 'ข้อมูลอะไหล่ไม่ถูกต้อง';
      end if;
      if v_qty is null or v_qty <= 0 then
        raise exception 'จำนวนอะไหล่ต้องมากกว่า 0';
      end if;

      insert into public.ticket_parts (ticket_id, part_id, quantity)
      values (p_ticket_id, v_part_id, v_qty);
    end loop;
  end if;

  update public.tickets
  set path = p_path,
      tech_opinion = trim(p_tech_opinion),
      unrepairable_reason = case when p_path = 'UNREPAIRABLE' then trim(p_unrepairable_reason) else null end,
      reject_reason = null,
      current_step = 'AWAITING_INSPECTOR'
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'ช่างลงความเห็น', 'AWAITING_TECH', 'AWAITING_INSPECTOR');

  return v_ticket;
end;
$$;

revoke all on function public.submit_tech_assessment(uuid, public.ticket_path, text, text, jsonb) from public;
grant execute on function public.submit_tech_assessment(uuid, public.ticket_path, text, text, jsonb) to authenticated;

-- ---------------------------------------------------------------------------
-- 3) ตรวจสอบ ตรวจความเห็นช่าง → อนุมัติ (ไป INV หรือหัวหน้า แล้วแต่ทาง) หรือ ตีกลับ
-- ---------------------------------------------------------------------------

create function public.inspector_review(
  p_ticket_id uuid,
  p_approve boolean,
  p_reject_reason text default null
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
  v_next public.ticket_step;
begin
  if not public.has_role('INSPECTOR') then
    raise exception 'เฉพาะผู้ตรวจสอบเท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_INSPECTOR' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นตรวจสอบ';
  end if;

  if not p_approve then
    if trim(coalesce(p_reject_reason, '')) = '' then
      raise exception 'กรุณาระบุเหตุผลที่ตีกลับ';
    end if;

    update public.tickets
    set current_step = 'AWAITING_TECH', reject_reason = trim(p_reject_reason)
    where id = p_ticket_id
    returning * into v_ticket;

    perform public._log_history(p_ticket_id, 'ตีกลับ', 'AWAITING_INSPECTOR', 'AWAITING_TECH', trim(p_reject_reason));
    return v_ticket;
  end if;

  v_next := case v_ticket.path
    when 'SELF_REPAIR_PARTS' then 'AWAITING_INV'::public.ticket_step
    when 'UNREPAIRABLE' then 'AWAITING_INV'::public.ticket_step
    else 'AWAITING_SUPERVISOR'::public.ticket_step
  end;

  update public.tickets
  set current_step = v_next, reject_reason = null
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'ตรวจสอบอนุมัติ', 'AWAITING_INSPECTOR', v_next);
  return v_ticket;
end;
$$;

revoke all on function public.inspector_review(uuid, boolean, text) from public;
grant execute on function public.inspector_review(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 4) INV (เฉพาะทาง SELF_REPAIR_PARTS และ UNREPAIRABLE) — บันทึกเลขใบเบิก/ตรวจเอกสารครบ
--    แล้วส่งต่อหัวหน้า หรือ ตีกลับ
-- ---------------------------------------------------------------------------

create function public.inv_review(
  p_ticket_id uuid,
  p_approve boolean,
  p_reject_reason text default null,
  p_inv_requisition_no text default null
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
  v_doc_count integer;
begin
  if not public.has_role('INV') then
    raise exception 'เฉพาะ INV เท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_INV' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้น INV';
  end if;

  if not p_approve then
    if trim(coalesce(p_reject_reason, '')) = '' then
      raise exception 'กรุณาระบุเหตุผลที่ตีกลับ';
    end if;

    update public.tickets
    set current_step = 'AWAITING_TECH', reject_reason = trim(p_reject_reason)
    where id = p_ticket_id
    returning * into v_ticket;

    perform public._log_history(p_ticket_id, 'ตีกลับ', 'AWAITING_INV', 'AWAITING_TECH', trim(p_reject_reason));
    return v_ticket;
  end if;

  if v_ticket.path = 'SELF_REPAIR_PARTS' then
    if trim(coalesce(p_inv_requisition_no, '')) = '' then
      raise exception 'กรุณาระบุเลขที่ใบเบิก';
    end if;

    update public.tickets
    set current_step = 'AWAITING_SUPERVISOR',
        inv_requisition_no = trim(p_inv_requisition_no),
        reject_reason = null
    where id = p_ticket_id
    returning * into v_ticket;

  elsif v_ticket.path = 'UNREPAIRABLE' then
    select count(distinct kind) into v_doc_count
    from public.attachments
    where ticket_id = p_ticket_id and kind in ('QUOTE', 'SPEC', 'REPORT');

    if v_doc_count < 3 then
      raise exception 'แนบเอกสารยังไม่ครบ 3 อย่าง (ใบเสนอราคา/สเปค/รายงาน)';
    end if;

    update public.tickets
    set current_step = 'AWAITING_SUPERVISOR', reject_reason = null
    where id = p_ticket_id
    returning * into v_ticket;

  else
    raise exception 'เส้นทางนี้ไม่ควรมาถึงขั้น INV';
  end if;

  perform public._log_history(p_ticket_id, 'INV ดำเนินการ', 'AWAITING_INV', 'AWAITING_SUPERVISOR');
  return v_ticket;
end;
$$;

revoke all on function public.inv_review(uuid, boolean, text, text) from public;
grant execute on function public.inv_review(uuid, boolean, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5) หัวหน้า อนุมัติปิดงาน (หรืออนุมัติให้ส่งห้างถ้าทาง VENDOR) หรือ ตีกลับ
-- ---------------------------------------------------------------------------

create function public.supervisor_review(
  p_ticket_id uuid,
  p_approve boolean,
  p_reject_reason text default null
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
begin
  if not public.has_role('SUPERVISOR') then
    raise exception 'เฉพาะหัวหน้าเท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_SUPERVISOR' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นหัวหน้า';
  end if;

  if not p_approve then
    if trim(coalesce(p_reject_reason, '')) = '' then
      raise exception 'กรุณาระบุเหตุผลที่ตีกลับ';
    end if;

    update public.tickets
    set current_step = 'AWAITING_TECH', reject_reason = trim(p_reject_reason)
    where id = p_ticket_id
    returning * into v_ticket;

    perform public._log_history(p_ticket_id, 'ตีกลับ', 'AWAITING_SUPERVISOR', 'AWAITING_TECH', trim(p_reject_reason));
    return v_ticket;
  end if;

  if v_ticket.path = 'VENDOR' then
    update public.tickets
    set current_step = 'AWAITING_VENDOR_SHIP', reject_reason = null
    where id = p_ticket_id
    returning * into v_ticket;

    perform public._log_history(p_ticket_id, 'อนุมัติให้ส่งห้าง', 'AWAITING_SUPERVISOR', 'AWAITING_VENDOR_SHIP');
  else
    update public.tickets
    set current_step = 'CLOSED', reject_reason = null, closed_at = now()
    where id = p_ticket_id
    returning * into v_ticket;

    perform public._log_history(p_ticket_id, 'อนุมัติปิดงาน', 'AWAITING_SUPERVISOR', 'CLOSED');
  end if;

  return v_ticket;
end;
$$;

revoke all on function public.supervisor_review(uuid, boolean, text) from public;
grant execute on function public.supervisor_review(uuid, boolean, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 6) งานส่งห้าง: ช่างบันทึกการส่งเครื่อง
-- ---------------------------------------------------------------------------

create function public.vendor_ship(
  p_ticket_id uuid,
  p_vendor_name text,
  p_vendor_sent_at date default current_date
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
begin
  if not public.has_role('TECH') then
    raise exception 'เฉพาะช่างเท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_VENDOR_SHIP' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นส่งห้าง';
  end if;
  if trim(coalesce(p_vendor_name, '')) = '' then
    raise exception 'กรุณาระบุชื่อห้าง/ร้าน/บริษัท';
  end if;

  update public.tickets
  set vendor_name = trim(p_vendor_name),
      vendor_sent_at = coalesce(p_vendor_sent_at, current_date),
      current_step = 'AWAITING_VENDOR_RESULT'
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'ส่งเครื่องให้ห้าง', 'AWAITING_VENDOR_SHIP', 'AWAITING_VENDOR_RESULT');
  return v_ticket;
end;
$$;

revoke all on function public.vendor_ship(uuid, text, date) from public;
grant execute on function public.vendor_ship(uuid, text, date) to authenticated;

-- ---------------------------------------------------------------------------
-- 7) งานส่งห้าง: ช่างบันทึกผลที่ห้างแจ้งมา (ซ่อมได้ / ซ่อมไม่ได้)
-- ---------------------------------------------------------------------------

create function public.vendor_report_result(
  p_ticket_id uuid,
  p_vendor_result public.vendor_result
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
begin
  if not public.has_role('TECH') then
    raise exception 'เฉพาะช่างเท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_VENDOR_RESULT' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นรอผลห้าง';
  end if;

  update public.tickets
  set vendor_result = p_vendor_result,
      current_step = 'AWAITING_INV_VENDOR_DOCS'
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'ห้างแจ้งผล', 'AWAITING_VENDOR_RESULT', 'AWAITING_INV_VENDOR_DOCS');
  return v_ticket;
end;
$$;

revoke all on function public.vendor_report_result(uuid, public.vendor_result) from public;
grant execute on function public.vendor_report_result(uuid, public.vendor_result) to authenticated;

-- ---------------------------------------------------------------------------
-- 8) งานส่งห้าง: INV แนบเอกสารตามผลห้างแล้วปิดงาน
--    ห้างแจ้งซ่อมได้ → ต้องมีใบเสนอราคา (QUOTE)
--    ห้างแจ้งซ่อมไม่ได้ → ต้องมีสเปค (SPEC) และรายงาน (REPORT)
-- ---------------------------------------------------------------------------

create function public.inv_finalize_vendor(
  p_ticket_id uuid
) returns public.tickets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
  v_has_quote boolean;
  v_has_spec boolean;
  v_has_report boolean;
begin
  if not public.has_role('INV') then
    raise exception 'เฉพาะ INV เท่านั้นที่ทำรายการนี้ได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id for update;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;
  if v_ticket.current_step <> 'AWAITING_INV_VENDOR_DOCS' then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นรอเอกสารห้าง';
  end if;

  select exists(select 1 from public.attachments where ticket_id = p_ticket_id and kind = 'QUOTE') into v_has_quote;
  select exists(select 1 from public.attachments where ticket_id = p_ticket_id and kind = 'SPEC') into v_has_spec;
  select exists(select 1 from public.attachments where ticket_id = p_ticket_id and kind = 'REPORT') into v_has_report;

  if v_ticket.vendor_result = 'REPAIRED' and not v_has_quote then
    raise exception 'ห้างแจ้งซ่อมได้ ต้องแนบใบเสนอราคาก่อน';
  end if;

  if v_ticket.vendor_result = 'NOT_REPAIRED' and not (v_has_spec and v_has_report) then
    raise exception 'ห้างแจ้งซ่อมไม่ได้ ต้องแนบสเปคและรายงานก่อน';
  end if;

  update public.tickets
  set current_step = 'CLOSED', closed_at = now()
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'แนบเอกสารตามผลห้าง ปิดงาน', 'AWAITING_INV_VENDOR_DOCS', 'CLOSED');
  return v_ticket;
end;
$$;

revoke all on function public.inv_finalize_vendor(uuid) from public;
grant execute on function public.inv_finalize_vendor(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 9) แนบไฟล์ — ไฟล์ตัวจริงอัปโหลดเข้า storage bucket 'attachments' โดยตรงจาก client
--    (policy เดิมอนุญาตอยู่แล้ว) แล้วเรียกฟังก์ชันนี้เพื่อบันทึก metadata แบบมีเงื่อนไข
--    เฉพาะ INV และเฉพาะตอนที่ ticket อยู่ในขั้นที่แนบเอกสารได้จริง
-- ---------------------------------------------------------------------------

create function public.add_attachment(
  p_ticket_id uuid,
  p_kind public.attachment_kind,
  p_storage_path text
) returns public.attachments
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ticket public.tickets;
  v_row public.attachments;
begin
  if not public.has_role('INV') then
    raise exception 'เฉพาะ INV เท่านั้นที่แนบเอกสารได้';
  end if;

  select * into v_ticket from public.tickets where id = p_ticket_id;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;

  if v_ticket.current_step not in ('AWAITING_INV', 'AWAITING_INV_VENDOR_DOCS') then
    raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นที่แนบเอกสารได้';
  end if;

  if trim(coalesce(p_storage_path, '')) = '' then
    raise exception 'ไม่พบไฟล์ที่อัปโหลด';
  end if;

  insert into public.attachments (ticket_id, kind, storage_path, uploaded_by)
  values (p_ticket_id, p_kind, p_storage_path, auth.uid())
  returning * into v_row;

  return v_row;
end;
$$;

revoke all on function public.add_attachment(uuid, public.attachment_kind, text) from public;
grant execute on function public.add_attachment(uuid, public.attachment_kind, text) to authenticated;
