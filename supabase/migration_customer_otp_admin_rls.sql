-- TheKissa customer authentication prerequisites and admin-only data policies.
-- Set the existing admin user's trusted app_metadata.role to "admin" before
-- running this migration, then sign out/in so the new claim is in the JWT.
-- Never set the admin role from browser/client code.
--
-- Run in Supabase Dashboard > SQL Editor after SETUP_ONCE.sql. Safe to rerun.

do $$
begin
  if not exists (
    select 1 from auth.users
    where raw_app_meta_data ->> 'role' = 'admin'
  ) then
    raise exception 'Assign app_metadata.role = admin to the existing admin account before running this migration.';
  end if;
end
$$;

create table if not exists public.categories (
  id int primary key check (id = 1),
  data jsonb not null default '[]'::jsonb,
  updated_at timestamptz default now()
);
create table if not exists public.site_content (
  id int primary key check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  product_id text not null,
  name text not null,
  rating int not null check (rating between 1 and 5),
  text text default '',
  photo_url text default '',
  status text default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz default now()
);

alter table public.products enable row level security;
alter table public.bookings enable row level security;
alter table public.deliveries enable row level security;
alter table public.categories enable row level security;
alter table public.site_content enable row level security;
alter table public.reviews enable row level security;

-- Products stay publicly readable; only trusted admins can write them.
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (true);
drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Customers may place orders; only trusted admins may read or manage orders.
drop policy if exists "anyone can book" on public.bookings;
create policy "anyone can book" on public.bookings
  for insert with check (char_length(name) >= 3 and char_length(phone) >= 10);
drop policy if exists "admin read bookings" on public.bookings;
create policy "admin read bookings" on public.bookings
  for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "admin update bookings" on public.bookings;
create policy "admin update bookings" on public.bookings
  for update to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
drop policy if exists "admin delete bookings" on public.bookings;
create policy "admin delete bookings" on public.bookings
  for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Keep public tracking-link access unchanged; restrict delivery deletion.
drop policy if exists "public delivery upsert" on public.deliveries;
drop policy if exists "link read deliveries" on public.deliveries;
create policy "link read deliveries" on public.deliveries
  for select to anon, authenticated using (true);
drop policy if exists "link create deliveries" on public.deliveries;
create policy "link create deliveries" on public.deliveries
  for insert to anon, authenticated with check (true);
drop policy if exists "link update deliveries" on public.deliveries;
create policy "link update deliveries" on public.deliveries
  for update to anon, authenticated using (true) with check (true);
drop policy if exists "admin delete deliveries" on public.deliveries;
create policy "admin delete deliveries" on public.deliveries
  for delete to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Public category/content reads remain public; writes require the admin claim.
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);
drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "public read site_content" on public.site_content;
create policy "public read site_content" on public.site_content
  for select using (true);
drop policy if exists "admin write site_content" on public.site_content;
create policy "admin write site_content" on public.site_content
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Customers may submit/read approved reviews; only admins manage moderation.
drop policy if exists "anyone can review" on public.reviews;
create policy "anyone can review" on public.reviews
  for insert to anon, authenticated
  with check (char_length(name) >= 2 and rating between 1 and 5 and char_length(text) <= 1000);
drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews
  for select to anon, authenticated using (status = 'approved');
drop policy if exists "admin manage reviews" on public.reviews;
create policy "admin manage reviews" on public.reviews
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Product images remain public to read; only trusted admins may manage them.
drop policy if exists "public read images" on storage.objects;
create policy "public read images" on storage.objects
  for select using (bucket_id = 'product-images');
drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects
  for all to authenticated
  using (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check (bucket_id = 'product-images' and (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
