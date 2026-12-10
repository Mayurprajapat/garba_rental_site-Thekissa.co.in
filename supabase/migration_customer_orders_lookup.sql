-- Harden customer order lookup for existing Supabase projects.
-- Run in Supabase Dashboard > SQL Editor after deployment.
-- Only new, unguessable order IDs can be looked up; personal/payment fields are never returned.

drop function if exists public.get_my_orders_by_phone(text);
drop function if exists public.get_my_order_by_id(text);

create function public.get_my_order_by_id(p_order_id text)
returns table (
  order_id text,
  created_at timestamptz,
  event_date date,
  items jsonb,
  subtotal int,
  total int,
  deposit int,
  token_amount int,
  payment_mode text,
  payment_status text,
  status text,
  ready_date date,
  admin_note text
)
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  needle text;
begin
  needle := upper(trim(coalesce(p_order_id, '')));
  if needle !~ '^RL-[0-9]{4}-[A-F0-9]{32}$' then
    return;
  end if;
  return query
  select b.order_id, b.created_at, b.event_date, b.items, b.subtotal, b.total,
         b.deposit, b.token_amount, b.payment_mode, b.payment_status, b.status,
         b.ready_date, b.admin_note
  from public.bookings b
  where upper(trim(coalesce(b.order_id, ''))) = needle
  limit 1;
end;
$$;

revoke all on function public.get_my_order_by_id(text) from public;
grant execute on function public.get_my_order_by_id(text) to anon, authenticated;
