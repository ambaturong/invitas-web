-- Menambah 10 template baru (tanpa mengubah template yang sudah ada).
-- Aman dijalankan ulang: baris dengan slug yang sama tidak dimasukkan lagi.

insert into public.products
  (category_id, title, slug, description, preview_image, live_preview_theme,
   price_digital, price_physical, price_bundle, name_print_fee_per_pcs, weight_gram, is_active)
select c.id, v.title, v.slug, v.description, v.preview_image, v.theme,
       v.pd, v.pp, v.pb, 500, v.w, true
from (values
  ('seminar-akademik', 'Seminar Akademik — Biru Modern', 'seminar-akademik-biru-modern',
   'Undangan seminar dengan judul tebal, kotak tanggal dan waktu, serta latar gedung perkantoran.',
   '/templates/seminar-ai-akademik-sd.jpg', 'tpl:seminar-ai-akademik', 85000, 250000, 310000, 450),
  ('seminar-akademik', 'Workshop Digital Marketing — Krem & Cokelat', 'workshop-digital-marketing-krem-cokelat',
   'Undangan workshop dengan judul besar, panel cokelat, dan foto tim sedang berdiskusi.',
   '/templates/digital-marketing-workshop-sd.jpg', 'tpl:digital-marketing-workshop', 85000, 250000, 310000, 450),
  ('acara-keluarga', 'Bazar Natal — Merah & Emas', 'bazar-natal-merah-emas',
   'Undangan bazar amal bernuansa Natal dengan bingkai foto oval dan ornamen rusa emas.',
   '/templates/bazar-natal-sd.jpg', 'tpl:bazar-natal', 60000, 200000, 245000, 450),
  ('entertainment', 'Music Party — Merah Gelap', 'music-party-merah-gelap',
   'Undangan pesta musik dengan judul besar, tiga foto konser, dan latar kerumunan malam.',
   '/templates/music-party-sd.jpg', 'tpl:music-party', 60000, 200000, 245000, 450),
  ('entertainment', 'Jazz Night — Ungu & Hitam Putih', 'jazz-night-ungu-hitam-putih',
   'Undangan malam jazz dengan foto hitam putih pemain bass dan panel ungu.',
   '/templates/jazz-night-sd.jpg', 'tpl:jazz-night', 60000, 200000, 245000, 450),
  ('entertainment', 'Hype After Dawn — Merah & Krem', 'hype-after-dawn-merah-krem',
   'Undangan acara underground dengan foto DJ, judul tebal, dan panel krem.',
   '/templates/hype-after-dawn-sd.jpg', 'tpl:hype-after-dawn', 60000, 200000, 245000, 450),
  ('entertainment', 'Tahun Baru Cocktail — Retro', 'tahun-baru-cocktail-retro',
   'Undangan malam tahun baru dengan tiga gelas koktail berwarna dan judul tulisan tangan.',
   '/templates/tahun-baru-cocktail-sd.jpg', 'tpl:tahun-baru-cocktail', 60000, 200000, 245000, 450),
  ('sports-event', 'Tennis Competition — Biru Lapangan', 'tennis-competition-biru-lapangan',
   'Undangan turnamen tenis dengan foto pemain di lapangan biru dan judul berwarna teal.',
   '/templates/tennis-competition-sd.jpg', 'tpl:tennis-competition', 60000, 200000, 245000, 450),
  ('acara-keluarga', 'Yuk Bowling Bersama — Navy & Kuning', 'yuk-bowling-bersama-navy-kuning',
   'Undangan ulang tahun bowling dengan latar navy, ikon pin dan bola, serta judul kuning.',
   '/templates/bowling-ulang-tahun-sd.jpg', 'tpl:bowling-ulang-tahun', 60000, 200000, 245000, 450),
  ('sports-event', 'Undangan Komunitas Basket — Navy & Oranye', 'undangan-komunitas-basket-navy-oranye',
   'Undangan komunitas basket dengan judul tebal, rincian hari, waktu, dan lokasi, serta ilustrasi bola dan ring.',
   '/templates/basket-komunitas-sd.jpg', 'tpl:basket-komunitas', 60000, 200000, 245000, 450)
) as v(cat_slug, title, slug, description, preview_image, theme, pd, pp, pb, w)
join public.categories c on c.slug = v.cat_slug
where not exists (select 1 from public.products p where p.slug = v.slug);
