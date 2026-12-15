-- LANGKAH 8: jalankan di Supabase > SQL Editor. Aman dijalankan ulang.
-- Testimonial publik di beranda: hanya ulasan bintang 4-5 yang ada komentarnya,
-- nama disamarkan, email tidak pernah keluar. Bisa dibaca pengunjung tanpa login.
create or replace function public.get_public_testimonials(p_limit int default 20)
returns table (display_name text, rating int, comment text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select
    case
      when coalesce(trim(u.name), '') = '' then 'Pelanggan Invitas'
      else
        left(split_part(trim(u.name), ' ', 1), 1) || '***'
        || case when position(' ' in trim(u.name)) > 0
                then ' ' || upper(left(split_part(trim(u.name), ' ', 2), 1)) || '.'
                else '' end
    end as display_name,
    r.rating,
    r.comment,
    r.created_at
  from public.reviews r
  join public.orders o on o.id = r.order_id
  left join public.users u on u.id = o.user_id
  where r.rating >= 4
    and r.comment is not null
    and char_length(trim(r.comment)) > 0
  order by r.created_at desc
  limit least(greatest(coalesce(p_limit, 20), 1), 50);
$$;

revoke all on function public.get_public_testimonials(int) from public;
grant execute on function public.get_public_testimonials(int) to anon, authenticated;
