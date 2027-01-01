alter table public.bookings
  add column if not exists instagram_username text not null default '';
