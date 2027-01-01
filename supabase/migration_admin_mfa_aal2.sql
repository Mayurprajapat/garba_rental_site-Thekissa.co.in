-- Enforce authenticator MFA for trusted admin access.
-- Run after the other production migrations. Admin data remains unavailable until the MFA UI is deployed and enrolled.
-- Delivery links continue to work through the scoped get_delivery_by_code/update_delivery_position RPCs.

begin;

create or replace function public.admin_has_aal2()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'
    and auth.jwt() ->> 'aal' = 'aal2',
    false
  );
$$;

revoke all on function public.admin_has_aal2() from public, anon;
grant execute on function public.admin_has_aal2() to authenticated;

drop policy if exists "admin write products" on public.products;
create policy "admin write products" on public.products
  for all to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin read bookings" on public.bookings;
create policy "admin read bookings" on public.bookings
  for select to authenticated
  using ((select public.admin_has_aal2()));

drop policy if exists "admin update bookings" on public.bookings;
create policy "admin update bookings" on public.bookings
  for update to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin delete bookings" on public.bookings;
create policy "admin delete bookings" on public.bookings
  for delete to authenticated
  using ((select public.admin_has_aal2()));

drop policy if exists "admin write categories" on public.categories;
create policy "admin write categories" on public.categories
  for all to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin write site_content" on public.site_content;
create policy "admin write site_content" on public.site_content
  for all to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin manage reviews" on public.reviews;
create policy "admin manage reviews" on public.reviews
  for all to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin read customer profiles" on public.customer_profiles;
create policy "admin read customer profiles" on public.customer_profiles
  for select to authenticated
  using ((select public.admin_has_aal2()));

alter table public.deliveries enable row level security;
drop policy if exists "admin delete deliveries" on public.deliveries;
drop policy if exists "admin manage deliveries" on public.deliveries;
drop policy if exists "public delivery upsert" on public.deliveries;
drop policy if exists "link read deliveries" on public.deliveries;
drop policy if exists "link create deliveries" on public.deliveries;
drop policy if exists "link update deliveries" on public.deliveries;
revoke all on table public.deliveries from public, anon;
grant select, insert, update, delete on table public.deliveries to authenticated;
create policy "admin manage deliveries" on public.deliveries
  for all to authenticated
  using ((select public.admin_has_aal2()))
  with check ((select public.admin_has_aal2()));

drop policy if exists "admin upload images" on storage.objects;
create policy "admin upload images" on storage.objects
  for all to authenticated
  using (
    bucket_id = 'product-images'
    and (select public.admin_has_aal2())
  )
  with check (
    bucket_id = 'product-images'
    and (select public.admin_has_aal2())
  );

update storage.buckets
set public = false,
    file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp']
where id = 'payment-proofs';

drop policy if exists "public read proofs" on storage.objects;
drop policy if exists "admin read proofs" on storage.objects;
create policy "admin read proofs" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'payment-proofs'
    and (select public.admin_has_aal2())
  );

create or replace function public.admin_get_customer_orders(p_phone text)
returns setof public.bookings
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  digits text;
begin
  if not public.admin_has_aal2() then
    raise exception 'Admin access requires verified MFA' using errcode = '42501';
  end if;

  digits := right(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g'), 10);
  if char_length(digits) < 10 then
    return;
  end if;

  return query
  select b.*
  from public.bookings b
  where right(regexp_replace(coalesce(b.phone, ''), '\D', '', 'g'), 10) = digits
  order by b.created_at desc;
end;
$$;

commit;
