-- เพิ่มประเภทอุปกรณ์ (เลือกตอนแจ้งซ่อม) ใช้กรองรายการงานและรายงานได้

create type public.equipment_category as enum (
  'COMPUTER',
  'PRINTER',
  'NETWORK',
  'SOFTWARE',
  'OTHER'
);

alter table public.tickets add column equipment_category public.equipment_category;

drop function if exists public.create_ticket(text, text, text, text, text);

create function public.create_ticket(
  p_department text,
  p_equipment_name text,
  p_symptom text,
  p_contact_phone text,
  p_equipment_category public.equipment_category,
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
  if trim(coalesce(p_contact_phone, '')) = '' then
    raise exception 'กรุณาระบุเบอร์โทรติดต่อ';
  end if;
  if p_equipment_category is null then
    raise exception 'กรุณาเลือกประเภทอุปกรณ์';
  end if;

  insert into public.tickets (
    requester_id, department, equipment_name, asset_no, symptom, contact_phone, equipment_category
  )
  values (
    auth.uid(),
    trim(p_department),
    trim(p_equipment_name),
    nullif(trim(p_asset_no), ''),
    trim(p_symptom),
    trim(p_contact_phone),
    p_equipment_category
  )
  returning * into v_ticket;

  perform public._log_history(v_ticket.id, 'แจ้งซ่อม', null, 'AWAITING_TECH');

  return v_ticket;
end;
$$;

revoke all on function public.create_ticket(text, text, text, text, public.equipment_category, text) from public;
grant execute on function public.create_ticket(text, text, text, text, public.equipment_category, text) to authenticated;
