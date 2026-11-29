-- Customer account directory for the Admin dashboard.
-- Run after migration_customer_otp_admin_rls.sql. Safe to rerun.

do $$
begin
  if not exists (
    select 1 from auth.users
    where raw_app_meta_data ->> 'role' = 'admin'
  ) then
    raise exception 'Set the trusted admin role before installing the customer directory.';
  end if;
end
$$;

create table if not exists public.customer_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text,
  phone text,
  created_at timestamptz not null default now(),
  last_sign_in_at timestamptz,
  email_confirmed_at timestamptz,
  phone_confirmed_at timestamptz
);

alter table public.customer_profiles enable row level security;
revoke all on table public.customer_profiles from public, anon, authenticated;
grant select on table public.customer_profiles to authenticated;

drop policy if exists "admin read customer profiles" on public.customer_profiles;
create policy "admin read customer profiles"
  on public.customer_profiles for select to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

create or replace function public.sync_customer_profile_from_auth()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
begin
  if new.raw_app_meta_data ->> 'role' = 'admin' then
    delete from public.customer_profiles where user_id = new.id;
    return new;
  end if;

  insert into public.customer_profiles (
    user_id,
    email,
    phone,
    created_at,
    last_sign_in_at,
    email_confirmed_at,
    phone_confirmed_at
  )
  values (
    new.id,
    nullif(new.email, ''),
    nullif(new.phone, ''),
    new.created_at,
    new.last_sign_in_at,
    new.email_confirmed_at,
    new.phone_confirmed_at
  )
  on conflict (user_id) do update set
    email = excluded.email,
    phone = excluded.phone,
    last_sign_in_at = excluded.last_sign_in_at,
    email_confirmed_at = excluded.email_confirmed_at,
    phone_confirmed_at = excluded.phone_confirmed_at;

  return new;
end;
$$;

revoke all on function public.sync_customer_profile_from_auth() from public, anon, authenticated;
drop trigger if exists sync_customer_profile_from_auth on auth.users;
create trigger sync_customer_profile_from_auth
  after insert or update on auth.users
  for each row execute function public.sync_customer_profile_from_auth();

insert into public.customer_profiles (
  user_id,
  email,
  phone,
  created_at,
  last_sign_in_at,
  email_confirmed_at,
  phone_confirmed_at
)
select
  id,
  nullif(email, ''),
  nullif(phone, ''),
  created_at,
  last_sign_in_at,
  email_confirmed_at,
  phone_confirmed_at
from auth.users
where coalesce(raw_app_meta_data ->> 'role', '') <> 'admin'
on conflict (user_id) do update set
  email = excluded.email,
  phone = excluded.phone,
  last_sign_in_at = excluded.last_sign_in_at,
  email_confirmed_at = excluded.email_confirmed_at,
  phone_confirmed_at = excluded.phone_confirmed_at;

create or replace function public.admin_get_customer_orders(p_phone text)
returns setof public.bookings
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  digits text;
begin
  if coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') <> 'admin' then
    raise exception 'Admin access required' using errcode = '42501';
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

revoke all on function public.admin_get_customer_orders(text) from public, anon, authenticated;
grant execute on function public.admin_get_customer_orders(text) to authenticated;
