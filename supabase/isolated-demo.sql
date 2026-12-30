-- Shared project. Replace DEMO_KEY_SHA256 with the hex SHA-256 of a random
-- 32-byte server token. Never use a project-wide service key in this mode.
begin;
create table public.septic_demo_bookings (
  reference text primary key,
  visit_date date not null,
  visit_time time not null,
  service text not null,
  name text not null,
  phone text not null,
  address text not null,
  notes text not null default '',
  source text not null check (source in ('website', 'chat', 'phone')),
  created_at timestamptz not null default now(),
  call_id text,
  alert_status text check (alert_status in ('pending', 'sent', 'failed')),
  alert_attempts integer not null default 0,
  unique (visit_date, visit_time)
);
alter table public.septic_demo_bookings enable row level security;
revoke all on public.septic_demo_bookings from public, anon, authenticated;
grant select, insert, update (alert_status, alert_attempts) on public.septic_demo_bookings to anon;
create policy demo_server on public.septic_demo_bookings for all to anon
using (encode(sha256(convert_to(current_setting('request.headers', true)::json ->> 'x-septic-demo', 'UTF8')), 'hex') = 'DEMO_KEY_SHA256');
create table public.septic_demo_practice (call_id text primary key);
alter table public.septic_demo_practice enable row level security;
revoke all on public.septic_demo_practice from public, anon, authenticated;
grant select, insert on public.septic_demo_practice to anon;
create policy demo_server on public.septic_demo_practice for all to anon
using (encode(sha256(convert_to(current_setting('request.headers', true)::json ->> 'x-septic-demo', 'UTF8')), 'hex') = 'DEMO_KEY_SHA256');
commit;
