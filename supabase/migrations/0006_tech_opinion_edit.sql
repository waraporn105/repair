-- ช่างแก้ไขความเห็น/สาเหตุของตัวเองได้ แม้ส่งไปแล้ว จนกว่าหัวหน้าจะตัดสินใจ (อนุมัติ/ตีกลับ)
-- ที่ขั้น AWAITING_SUPERVISOR — ไม่เปลี่ยน current_step เพียงแก้ไขข้อความแล้วบันทึกประวัติ

create function public.update_tech_opinion(
  p_ticket_id uuid,
  p_tech_opinion text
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

  if v_ticket.current_step not in ('AWAITING_TECH', 'AWAITING_INSPECTOR', 'AWAITING_INV', 'AWAITING_SUPERVISOR') then
    raise exception 'แก้ไขความเห็นไม่ได้แล้ว เนื่องจากหัวหน้าตัดสินใจไปแล้ว';
  end if;

  if trim(coalesce(p_tech_opinion, '')) = '' then
    raise exception 'กรุณาระบุความเห็น/สาเหตุ';
  end if;

  update public.tickets
  set tech_opinion = trim(p_tech_opinion)
  where id = p_ticket_id
  returning * into v_ticket;

  perform public._log_history(p_ticket_id, 'แก้ไขความเห็นช่าง', v_ticket.current_step, v_ticket.current_step);

  return v_ticket;
end;
$$;

revoke all on function public.update_tech_opinion(uuid, text) from public;
grant execute on function public.update_tech_opinion(uuid, text) to authenticated;
