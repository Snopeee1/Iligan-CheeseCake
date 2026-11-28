-- Cake pre-orders, the alerts/messages log, and an optional email on bookings.
-- Run this once on Supabase BEFORE deploying the version that uses it
-- (Supabase dashboard -> SQL Editor -> paste -> Run). Safe to run twice.

alter table public.bookings add column if not exists email text;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique,
  item text not null,
  size text not null check (size in ('whole', 'box4', 'box8')),
  qty integer not null check (qty between 1 and 20),
  pickup_date date not null,
  pickup_time text not null,
  dedication text,
  name text not null,
  mobile text not null,
  email text,
  notes text,
  price integer check (price is null or price > 0),
  status text not null default 'new' check (status in ('new', 'confirmed', 'ready', 'picked-up', 'cancelled')),
  staff_note text,
  created_at timestamptz not null default now()
);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists orders_pickup_idx on public.orders (pickup_date);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  audience text not null check (audience in ('staff', 'guest')),
  channel text not null check (channel in ('email', 'sms', 'telegram', 'log')),
  "to" text,
  subject text not null,
  body text not null,
  status text not null check (status in ('sent', 'failed', 'skipped')),
  error text,
  kind text,
  ref_id text,
  created_at timestamptz not null default now()
);
create index if not exists notifications_created_idx on public.notifications (created_at desc);
create index if not exists notifications_ref_idx on public.notifications (ref_id, kind);

-- Same rule as the other tables: row-level security on, no public policies,
-- so only the server (with the secret key) can read or write.
alter table public.orders enable row level security;
alter table public.notifications enable row level security;
