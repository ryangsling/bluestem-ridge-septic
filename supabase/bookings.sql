-- Run in the Supabase SQL Editor for a fresh install or an existing demo.
create table if not exists public.bookings (
  id          bigint generated always as identity primary key,
  reference   text not null unique,
  visit_date  date not null,
  visit_time  time not null,
  service     text not null,
  name        text not null,
  phone       text not null,
  address     text not null,
  notes       text not null default '',
  source      text not null check (source in ('website', 'chat', 'phone')),
  created_at  timestamptz not null default now(),
  -- One truck, one visit per slot. Also serves lookups by date.
  constraint bookings_one_per_slot unique (visit_date, visit_time)
);

-- Names, phones and addresses: only the server's secret key may touch them.
-- With row level security on and no policies, public keys see nothing.
alter table public.bookings enable row level security;
revoke all on public.bookings from anon, authenticated;
grant select, insert, update, delete on public.bookings to service_role;

alter table public.bookings
  add column if not exists call_id text,
  add column if not exists alert_status text
    check (alert_status in ('pending', 'sent', 'failed')),
  add column if not exists alert_attempts integer not null default 0;
