-- ข้อมูลเริ่มต้น: ผู้ใช้แอดมินคนแรก + รายการอะไหล่ตัวอย่าง
-- หมายเหตุ: เปลี่ยนรหัสผ่านเริ่มต้นทันทีหลังเข้าระบบครั้งแรก

do $$
declare
  admin_id uuid := gen_random_uuid();
begin
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data, is_super_admin,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000',
    admin_id, 'authenticated', 'authenticated',
    'admin@repair.internal',
    crypt('ChangeMe123!', gen_salt('bf')),
    now(), now(), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    '{}'::jsonb,
    false, '', '', '', ''
  );

  insert into auth.identities (
    id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at
  ) values (
    gen_random_uuid(), admin_id, admin_id::text,
    jsonb_build_object('sub', admin_id::text, 'email', 'admin@repair.internal'),
    'email', now(), now(), now()
  );

  insert into public.profiles (id, username, display_name, position, roles)
  values (admin_id, 'admin', 'ผู้ดูแลระบบ', 'ผู้ดูแลระบบ', array['ADMIN']::public.user_role[]);
end $$;

insert into public.parts_catalog (name, unit) values
  ('เมาส์', 'ชิ้น'),
  ('คีย์บอร์ด', 'ชิ้น'),
  ('หมึกพิมพ์', 'ตลับ'),
  ('สายแลน', 'เส้น'),
  ('ลูกยางดึงกระดาษ', 'ชิ้น');
