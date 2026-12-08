-- LANGKAH 2: buat dulu usernya di Supabase > Authentication > Users > Add user
-- (centang Auto Confirm User). Lalu ganti email di baris bawah dan jalankan.
do $$
declare
  admin_email text := lower('GANTI_DENGAN_EMAIL_ADMIN');
  admin_id uuid;
begin
  select id into admin_id from auth.users where lower(email) = admin_email;
  if admin_id is null then
    raise exception 'User % belum ada di Authentication', admin_email;
  end if;

  update auth.users
     set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where id = admin_id;

  insert into public.users (id, name, email, whatsapp, password_hash, role)
  values (admin_id, 'Admin Invitas', admin_email, '-', 'supabase_managed', 'admin')
  on conflict (email) do update set role = 'admin';
end $$;
