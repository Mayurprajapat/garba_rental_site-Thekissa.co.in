-- Remove broad default table privileges that RLS alone cannot restrict (such as TRUNCATE).
-- Run after migration_admin_mfa_aal2.sql.

begin;

revoke all on table public.bookings from public, anon, authenticated;
grant insert on table public.bookings to anon, authenticated;
grant select, insert, update, delete on table public.bookings to authenticated;

revoke all on table public.products from public, anon, authenticated;
grant select on table public.products to anon, authenticated;
grant insert, update, delete on table public.products to authenticated;

revoke all on table public.categories from public, anon, authenticated;
grant select on table public.categories to anon, authenticated;
grant insert, update, delete on table public.categories to authenticated;

revoke all on table public.site_content from public, anon, authenticated;
grant select on table public.site_content to anon, authenticated;
grant insert, update, delete on table public.site_content to authenticated;

revoke all on table public.reviews from public, anon, authenticated;
grant select, insert on table public.reviews to anon;
grant select, insert, update, delete on table public.reviews to authenticated;

revoke all on table public.customer_profiles from public, anon, authenticated;
grant select on table public.customer_profiles to authenticated;

revoke all on table public.deliveries from public, anon, authenticated;
grant select, insert, update, delete on table public.deliveries to authenticated;

commit;
