-- LANGKAH 1: jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
begin;

create or replace function public.is_admin() returns boolean
language sql stable set search_path = ''
as $$ select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin' $$;

grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;

grant execute on function public.is_admin() to anon, authenticated;
grant select on public.categories, public.products, public.shipping_methods, public.promos to anon, authenticated;
grant select on public.users, public.orders, public.order_items, public.order_recipient_names to authenticated;
grant insert, update, delete on public.products, public.promos to authenticated;
grant update on public.orders to authenticated;
grant usage, select on sequence public.products_id_seq, public.promos_id_seq to authenticated;

do $$
declare t record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t.tablename);
  end loop;
end $$;

-- Katalog: semua orang boleh membaca yang aktif
drop policy if exists "baca katalog" on public.categories;
create policy "baca katalog" on public.categories for select to anon, authenticated using (true);
drop policy if exists "baca katalog" on public.products;
create policy "baca katalog" on public.products for select to anon, authenticated using (is_active);
drop policy if exists "baca katalog" on public.shipping_methods;
create policy "baca katalog" on public.shipping_methods for select to anon, authenticated using (is_active);
drop policy if exists "baca katalog" on public.promos;
create policy "baca katalog" on public.promos for select to anon, authenticated using (is_active);

-- Admin mengelola template dan voucher
drop policy if exists "admin kelola" on public.products;
create policy "admin kelola" on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin kelola" on public.promos;
create policy "admin kelola" on public.promos for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Pembeli hanya melihat datanya sendiri, admin melihat semua
drop policy if exists "lihat milik sendiri" on public.users;
create policy "lihat milik sendiri" on public.users for select to authenticated
  using (public.is_admin() or lower(email) = lower(auth.jwt() ->> 'email'));
drop policy if exists "lihat milik sendiri" on public.orders;
create policy "lihat milik sendiri" on public.orders for select to authenticated
  using (public.is_admin() or user_id in (select u.id from public.users u where lower(u.email) = lower(auth.jwt() ->> 'email')));
drop policy if exists "admin ubah pesanan" on public.orders;
create policy "admin ubah pesanan" on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "lihat milik sendiri" on public.order_items;
create policy "lihat milik sendiri" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_id));
drop policy if exists "lihat milik sendiri" on public.order_recipient_names;
create policy "lihat milik sendiri" on public.order_recipient_names for select to authenticated
  using (exists (select 1 from public.order_items i where i.id = order_item_id));

-- Pembeli hanya boleh menandai pesanannya "menunggu konfirmasi"
create or replace function public.confirm_my_order(p_order_id bigint) returns void
language sql security definer set search_path = ''
as $$
  update public.orders o
     set order_status = 'waiting_confirmation', wa_confirmed_at = now(), updated_at = now()
    from public.users u
   where o.id = p_order_id and o.user_id = u.id
     and lower(u.email) = lower(auth.jwt() ->> 'email')
     and o.order_status = 'pending_payment'
$$;
revoke all on function public.confirm_my_order(bigint) from public, anon;
grant execute on function public.confirm_my_order(bigint) to authenticated;

-- File: hanya admin yang boleh mengunggah/menghapus (URL publik tetap bisa dibuka)
drop policy if exists "Public Access invitas-files" on storage.objects;
drop policy if exists "admin kelola file" on storage.objects;
create policy "admin kelola file" on storage.objects for all to authenticated
  using (bucket_id = 'invitas-files' and public.is_admin())
  with check (bucket_id = 'invitas-files' and public.is_admin());

commit;
