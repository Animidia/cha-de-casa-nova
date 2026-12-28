-- CASA NOVA — estrutura inicial do catálogo
-- Projeto-alvo: nhkdspiqyveiqepzmaem
-- Aplique no SQL Editor do projeto CASA NOVA após revisar.

create extension if not exists pgcrypto;

create table if not exists public.gift_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.gifts (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.gift_categories(id) on delete set null,
  name text not null,
  description text,
  quantity_total integer not null default 1 check (quantity_total > 0),
  quantity_reserved integer not null default 0 check (quantity_reserved >= 0 and quantity_reserved <= quantity_total),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  gift_id uuid not null references public.gifts(id) on delete restrict,
  guest_name text not null check (length(trim(guest_name)) between 2 and 120),
  quantity integer not null default 1 check (quantity > 0),
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists gifts_category_active_idx on public.gifts(category_id, is_active);
create index if not exists reservations_gift_status_idx on public.reservations(gift_id, status);

alter table public.gift_categories enable row level security;
alter table public.gifts enable row level security;
alter table public.reservations enable row level security;

drop policy if exists "Public can read categories" on public.gift_categories;
create policy "Public can read categories" on public.gift_categories
  for select to anon, authenticated using (true);

drop policy if exists "Public can read active gifts" on public.gifts;
create policy "Public can read active gifts" on public.gifts
  for select to anon, authenticated using (is_active);

grant select on public.gift_categories, public.gifts to anon, authenticated;
revoke all on public.reservations from anon, authenticated;

-- Escrita e leitura de reservas permanecem bloqueadas para visitantes.
-- A próxima migração adicionará uma operação transacional cuidadosamente
-- autorizada (RPC/Edge Function) e o acesso administrativo protegido.
