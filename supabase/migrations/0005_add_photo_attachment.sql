-- ผู้แจ้งแนบรูปอุปกรณ์/อาการเสียได้ตอนแจ้งซ่อม (แนบหลังสร้างใบงานเสร็จ ในฟอร์มเดียวกัน)

alter type public.attachment_kind add value 'PHOTO';

create or replace function public.add_attachment(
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
  select * into v_ticket from public.tickets where id = p_ticket_id;
  if not found then
    raise exception 'ไม่พบใบงาน';
  end if;

  if p_kind = 'PHOTO' then
    if auth.uid() is null or auth.uid() <> v_ticket.requester_id then
      raise exception 'เฉพาะผู้แจ้งเท่านั้นที่แนบรูปได้';
    end if;
    if v_ticket.current_step <> 'AWAITING_TECH' then
      raise exception 'แนบรูปได้เฉพาะตอนแจ้งซ่อมเท่านั้น';
    end if;
  else
    if not public.has_role('INV') then
      raise exception 'เฉพาะ INV เท่านั้นที่แนบเอกสารได้';
    end if;
    if v_ticket.current_step not in ('AWAITING_INV', 'AWAITING_INV_VENDOR_DOCS') then
      raise exception 'ใบงานนี้ไม่ได้อยู่ในขั้นที่แนบเอกสารได้';
    end if;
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
