-- Staff account controls, 2-step sign-in, where bookings/orders came from,
-- menu items and photos added in the admin panel, the staff activity log,
-- and text-code PIN resets. Run once in Supabase (SQL Editor) BEFORE deploying
-- the version that uses it, after 20261128_orders_alerts.sql. Safe to run twice.

alter table public.staff add column if not exists disabled boolean not null default false;
alter table public.staff add column if not exists totp_secret text;

alter table public.bookings add column if not exists source text;
alter table public.orders add column if not exists source text;

alter table public.menu_overrides add column if not exists image_url text;

create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  category_id text not null,
  group_name text,
  name text not null,
  description text,
  price integer check (price is null or price >= 0),
  image_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.audit (
  id uuid primary key default gen_random_uuid(),
  at timestamptz not null default now(),
  staff_id uuid,
  staff_name text not null,
  action text not null,
  detail text
);
create index if not exists audit_at_idx on public.audit (at desc);

create table if not exists public.pin_resets (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  used boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists pin_resets_member_idx on public.pin_resets (member_id, created_at desc);

alter table public.menu_items enable row level security;
alter table public.audit enable row level security;
alter table public.pin_resets enable row level security;

-- Public bucket for menu photos (anyone can view; only the server, with the secret key, can upload).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('menu-photos', 'menu-photos', true, 4194304, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;
