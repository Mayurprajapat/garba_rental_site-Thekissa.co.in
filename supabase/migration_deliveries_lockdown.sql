-- Delivery-only privacy migration. The combined migration_private_tracking_and_proofs.sql
-- also secures payment screenshots and is preferred for a new handover.
-- Applying this migration rotates old codes; resend active delivery links.

begin;

alter table public.deliveries enable row level security;

drop policy if exists "public delivery upsert" on public.deliveries;
drop policy if exists "link read deliveries" on public.deliveries;
drop policy if exists "link create deliveries" on public.deliveries;
drop policy if exists "link update deliveries" on public.deliveries;
drop policy if exists "admin delete deliveries" on public.deliveries;
drop policy if exists "admin manage deliveries" on public.deliveries;

revoke all on table public.deliveries from anon;
grant select, insert, update, delete on table public.deliveries to authenticated;

create policy "admin manage deliveries" on public.deliveries
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

update public.deliveries
set code = upper(replace(gen_random_uuid()::text, '-', ''))
where code !~ '^[A-Fa-f0-9]{32}$';

create or replace function public.get_delivery_by_code(p_code text)
returns jsonb
language sql
security definer
set search_path = public, pg_temp
as $$
  select to_jsonb(d)
  from public.deliveries d
  where length(coalesce(p_code, '')) = 32
    and d.code = upper(p_code);
$$;

create or replace function public.update_delivery_position(
  p_code text, p_agent_lat double precision, p_agent_lng double precision, p_status text
)
returns boolean
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if length(coalesce(p_code, '')) <> 32 or p_status is null
     or p_agent_lat is null or p_agent_lat < -90 or p_agent_lat > 90
     or p_agent_lng is null or p_agent_lng < -180 or p_agent_lng > 180
     or p_status not in ('assigned', 'picked', 'onway', 'delivered') then
    return false;
  end if;

  update public.deliveries
  set agent_lat = p_agent_lat, agent_lng = p_agent_lng, status = p_status, updated_at = now()
  where code = upper(p_code);

  return found;
end;
$$;

revoke all on function public.get_delivery_by_code(text) from public;
revoke all on function public.update_delivery_position(text, double precision, double precision, text) from public;
grant execute on function public.get_delivery_by_code(text) to anon, authenticated;
grant execute on function public.update_delivery_position(text, double precision, double precision, text) to anon, authenticated;

commit;
