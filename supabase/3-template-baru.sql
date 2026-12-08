-- Mengganti katalog contoh lama dengan 4 template baru.
-- Aman dijalankan ulang. Produk lama tidak dihapus, hanya dinonaktifkan,
-- supaya pesanan lama (jika ada) tetap punya referensi.

update public.products set is_active = false
where live_preview_theme not like 'tpl:%';

insert into public.products
  (category_id, title, slug, description, preview_image, live_preview_theme,
   price_digital, price_physical, price_bundle, name_print_fee_per_pcs, weight_gram, is_active)
select c.id, v.title, v.slug, v.description, v.preview_image, v.theme,
       v.pd, v.pp, v.pb, 500, v.w, true
from (values
  ('pernikahan-lamaran', 'Pernikahan — Filmstrip Monokrom', 'pernikahan-filmstrip-monokrom',
   'Undangan pernikahan hitam-putih dengan tiga bingkai foto bergaya filmstrip. Ganti nama, tanggal, dan lokasi; desain kartu tetap.',
   '/templates/pernikahan-sd.jpg', 'tpl:pernikahan', 85000, 250000, 310000, 500),
  ('acara-keluarga', 'Pesta Ulang Tahun — Navy & Emas', 'pesta-ulang-tahun-navy-emas',
   'Undangan ulang tahun malam hari berlatar navy dengan huruf dan ornamen emas. Cocok untuk dinner atau perayaan dewasa.',
   '/templates/ulang-tahun-sd.jpg', 'tpl:ulang-tahun', 60000, 200000, 245000, 450),
  ('acara-keluarga', 'Tasyakuran Khitan — Hijau & Emas', 'tasyakuran-khitan-hijau-emas',
   'Undangan tasyakuran khitan bernuansa hijau tosca dan emas dengan bingkai foto anak serta kotak tanggal dan jam.',
   '/templates/khitan-sd.jpg', 'tpl:khitan', 60000, 200000, 245000, 450),
  ('acara-keluarga', 'Syukuran 7 Bulan Kehamilan — Floral Peach', 'syukuran-7-bulan-floral-peach',
   'Undangan syukuran tujuh bulan kehamilan dengan bunga cat air bernuansa peach dan ruang tulisan yang lega.',
   '/templates/syukuran-7-bulan-sd.jpg', 'tpl:syukuran-7-bulan', 60000, 200000, 245000, 450)
) as v(cat_slug, title, slug, description, preview_image, theme, pd, pp, pb, w)
join public.categories c on c.slug = v.cat_slug
where not exists (select 1 from public.products p where p.slug = v.slug);
