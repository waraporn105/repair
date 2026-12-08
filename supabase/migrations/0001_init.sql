-- ระบบแจ้งซ่อม IT โรงพยาบาลอุตรดิตถ์ — schema เริ่มต้น
-- (stage 1: ตาราง, enum, เลขที่ใบงาน, RLS พื้นฐาน, storage bucket)

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

create type public.user_role as enum ('TECH', 'INSPECTOR', 'INV', 'SUPERVISOR', 'ADMIN');

create type public.ticket_path as enum (
  'SELF_REPAIR',
  'SELF_REPAIR_PARTS',
  'VENDOR',
  'UNREPAIRABLE'
);

create type public.ticket_step as enum (
  'AWAITING_TECH',
  'AWAITING_INSPECTOR',
  'AWAITING_INV',
  'AWAITING_SUPERVISOR',
  'AWAITING_VENDOR_SHIP',
  'AWAITING_VENDOR_RESULT',
  'AWAITING_INV_VENDOR_DOCS',
  'CLOSED'
);

create type public.vendor_result as enum ('REPAIRED', 'NOT_REPAIRED');

create type public.attachment_kind as enum ('QUOTE', 'SPEC', 'REPORT', 'VENDOR_DOC');

-- ---------------------------------------------------------------------------
-- profiles — ผู้ใช้ของระบบ (1:1 กับ auth.users), บทบาทเก็บเป็น array ต่อคนได้หลายบทบาท
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique,
  display_name text not null,
  position text,
  roles public.user_role[] not null default '{}',
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- parts_catalog — รายการอะไหล่อ้างอิง (ไม่เชื่อมสต็อกจริงกับ HOSxP)
-- ---------------------------------------------------------------------------

create table public.parts_catalog (
  id bigint generated always as identity primary key,
  name text not null,
  unit text not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- เลขที่ใบงาน รูปแบบ 0001/2569 (รันต่อปี พ.ศ.)
-- ---------------------------------------------------------------------------

create table public.ticket_no_counters (
  buddhist_year integer primary key,
  last_no integer not null default 0
);

create function public.next_ticket_no() returns text
language plpgsql
as $$
declare
  v_buddhist_year integer := extract(year from now())::integer + 543;
  n integer;
begin
  insert into public.ticket_no_counters (buddhist_year, last_no)
  values (v_buddhist_year, 1)
  on conflict (buddhist_year)
  do update set last_no = public.ticket_no_counters.last_no + 1
  returning last_no into n;

  return lpad(n::text, 4, '0') || '/' || v_buddhist_year::text;
end;
$$;

-- ---------------------------------------------------------------------------
-- tickets — ใบงานซ่อม
-- ---------------------------------------------------------------------------

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_no text not null unique default public.next_ticket_no(),
  requester_id uuid not null references public.profiles (id),
  department text not null,
  equipment_name text not null,
  asset_no text,
  symptom text not null,

  path public.ticket_path,
  current_step public.ticket_step not null default 'AWAITING_TECH',

  tech_opinion text,
  reject_reason text,

  inv_requisition_no text,
  unrepairable_reason text,

  vendor_name text,
  vendor_sent_at date,
  vendor_result public.vendor_result,

  created_at timestamptz not null default now(),
  closed_at timestamptz
);

create index tickets_current_step_idx on public.tickets (current_step);
create index tickets_requester_idx on public.tickets (requester_id);
create index tickets_department_idx on public.tickets (department);

-- ---------------------------------------------------------------------------
-- ticket_history — ประวัติการทำงานทุกครั้ง (ใคร ทำอะไร เมื่อไร เพราะอะไร)
-- ---------------------------------------------------------------------------

create table public.ticket_history (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  actor_id uuid references public.profiles (id),
  action text not null,
  from_step public.ticket_step,
  to_step public.ticket_step,
  reason text,
  created_at timestamptz not null default now()
);

create index ticket_history_ticket_idx on public.ticket_history (ticket_id, created_at);

-- ---------------------------------------------------------------------------
-- ticket_parts — อะไหล่ที่ใช้ในแต่ละใบงาน
-- ---------------------------------------------------------------------------

create table public.ticket_parts (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  part_id bigint not null references public.parts_catalog (id),
  quantity integer not null check (quantity > 0)
);

create index ticket_parts_ticket_idx on public.ticket_parts (ticket_id);

-- ---------------------------------------------------------------------------
-- attachments — ไฟล์แนบ (ใบเสนอราคา/สเปค/รายงาน/เอกสารห้าง)
-- ---------------------------------------------------------------------------

create table public.attachments (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  kind public.attachment_kind not null,
  storage_path text not null,
  uploaded_by uuid references public.profiles (id),
  created_at timestamptz not null default now()
);

create index attachments_ticket_idx on public.attachments (ticket_id);

-- ---------------------------------------------------------------------------
-- helper: เช็คว่าผู้ใช้ปัจจุบันมีบทบาทนี้หรือไม่
-- ---------------------------------------------------------------------------

create function public.has_role(check_role public.user_role) returns boolean
language sql stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and check_role = any(roles)
  );
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security — เปิดทุกตาราง
-- ชั้นนี้เป็น defense-in-depth ชั้นที่สอง การบังคับ workflow จริงอยู่ใน RPC
-- function (SECURITY DEFINER) ของ stage ถัดไป ซึ่งจะเช็ค role+step ก่อนเปลี่ยน
-- สถานะเสมอ ไม่ใช่แค่ RLS ฝั่งนี้
-- ---------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.parts_catalog enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_history enable row level security;
alter table public.ticket_parts enable row level security;
alter table public.attachments enable row level security;

-- profiles: ทุกคนที่ login แล้วอ่านได้ (ใช้โชว์ชื่อผู้ทำในประวัติ/หน้าแอดมิน)
-- เขียนได้เฉพาะ ADMIN (การสร้างผู้ใช้จริงทำผ่าน service role จาก server action)
create policy profiles_select_authenticated on public.profiles
  for select to authenticated using (true);

create policy profiles_update_admin on public.profiles
  for update to authenticated using (public.has_role('ADMIN'));

-- parts_catalog: ทุกคนอ่านได้ แก้ไขเฉพาะ INV/ADMIN
create policy parts_catalog_select_authenticated on public.parts_catalog
  for select to authenticated using (true);

create policy parts_catalog_write_inv on public.parts_catalog
  for all to authenticated
  using (public.has_role('INV') or public.has_role('ADMIN'))
  with check (public.has_role('INV') or public.has_role('ADMIN'));

-- tickets: ทุกคนที่ login แล้วค้นหา/ดูได้ (ตามที่โจทย์ต้องการค้นหางานย้อนหลังข้ามหน่วยงาน)
-- ผู้เบิกสร้างงานของตัวเองได้ การเปลี่ยนสถานะทำผ่าน RPC เท่านั้น (ไม่มี policy update ตรงๆ)
create policy tickets_select_authenticated on public.tickets
  for select to authenticated using (true);

create policy tickets_insert_own on public.tickets
  for insert to authenticated with check (requester_id = auth.uid());

-- ticket_history / ticket_parts / attachments: อ่านได้ทุกคน, เขียนผ่าน RPC/service เท่านั้น
create policy ticket_history_select_authenticated on public.ticket_history
  for select to authenticated using (true);

create policy ticket_parts_select_authenticated on public.ticket_parts
  for select to authenticated using (true);

create policy attachments_select_authenticated on public.attachments
  for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Storage bucket สำหรับไฟล์แนบ (private, จำกัด PDF/รูปภาพ)
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'attachments',
  'attachments',
  false,
  10485760, -- 10MB
  array['application/pdf', 'image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do nothing;

create policy attachments_bucket_read on storage.objects
  for select to authenticated using (bucket_id = 'attachments');

create policy attachments_bucket_write on storage.objects
  for insert to authenticated with check (bucket_id = 'attachments');
