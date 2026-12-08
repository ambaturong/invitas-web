-- Harga halaman Paket Layanan yang bisa diubah admin.
-- Jalankan di Supabase > SQL Editor. Aman dijalankan ulang.

create table if not exists public.site_settings (
  key        text primary key,
  value      numeric not null check (value >= 0),
  label      text not null default '',
  updated_at timestamptz not null default now()
);

grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;
grant select, insert, update, delete on public.site_settings to service_role;

alter table public.site_settings enable row level security;

drop policy if exists "baca pengaturan" on public.site_settings;
create policy "baca pengaturan" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "admin kelola pengaturan" on public.site_settings;
create policy "admin kelola pengaturan" on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into public.site_settings (key, value, label) values
  ('paket_digital_mulai',        35000, 'Paket 1 Digital: harga mulai (Rp)'),
  ('paket_fisik_per_pcs',         4500, 'Paket 2 Fisik: harga per pcs (Rp)'),
  ('paket_bundling_per_pcs',      6000, 'Paket 3 Bundling: harga per pcs (Rp)'),
  ('label_nama_min_per_pcs',       400, 'Cetak label nama: minimal per pcs (Rp)'),
  ('label_nama_max_per_pcs',       500, 'Cetak label nama: maksimal per pcs (Rp)')
on conflict (key) do nothing;
