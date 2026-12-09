-- Customer email is optional; automatic invoice delivery uses it when present.
alter table public.bookings add column if not exists email text;

-- Private delivery state makes repeated webhook deliveries idempotent.
create table if not exists public.order_notification_deliveries (
  order_id text not null,
  channel text not null check (channel in ('admin_whatsapp', 'customer_whatsapp', 'customer_email')),
  status text not null default 'pending' check (status in ('pending', 'sending', 'sent', 'failed')),
  attempts integer not null default 0,
  last_error text,
  sent_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (order_id, channel)
);

alter table public.order_notification_deliveries enable row level security;
revoke all on public.order_notification_deliveries from anon, authenticated;
grant all on public.order_notification_deliveries to service_role;
