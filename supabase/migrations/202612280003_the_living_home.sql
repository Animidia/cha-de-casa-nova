-- BUILD 004, 005 e 006: casa interativa, Cofrinho dos Sonhos, Mural de Carinho e painel.
-- Projeto-alvo: CASA NOVA (nhkdspiqyveiqepzmaem). Aplicar depois de 202612280002.
-- Só acrescenta: não apaga presentes nem reservas. Pode ser executada mais de uma vez.

begin;

create schema if not exists private;

-- ───────────────────────── Administradores ─────────────────────────
-- Ter login não basta: só quem está nesta lista administra. Ela não é acessível pela API.
create table if not exists private.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;
revoke all on private.admins from public, anon, authenticated;

create or replace function private.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins where user_id = (select auth.uid()))
$$;
revoke all on function private.is_admin() from public;
grant usage on schema private to anon, authenticated;
grant execute on function private.is_admin() to authenticated;

create or replace function public.is_admin()
returns boolean language sql stable security invoker set search_path = '' as $$
  select private.is_admin()
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- ───────────────────────── Limite de envios ─────────────────────────
-- Guarda só um resumo irreversível do IP, e apaga registros antigos sozinho.
create table if not exists private.rate_salt (id boolean primary key default true check (id), salt text not null default gen_random_uuid()::text);
insert into private.rate_salt default values on conflict do nothing;
create table if not exists private.rate_events (
  bucket text not null,
  who text not null,
  created_at timestamptz not null default now()
);
create index if not exists rate_events_idx on private.rate_events (bucket, who, created_at);
create index if not exists rate_events_time_idx on private.rate_events (created_at);
alter table private.rate_salt enable row level security;
alter table private.rate_events enable row level security;
revoke all on private.rate_salt, private.rate_events from public, anon, authenticated;

create or replace function private.throttle(p_bucket text, p_max integer, p_window interval)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_headers json := nullif(current_setting('request.headers', true), '')::json;
  v_ip text := coalesce(v_headers->>'cf-connecting-ip', split_part(v_headers->>'x-forwarded-for', ',', 1), 'sem-ip');
  v_who text := md5((select salt from private.rate_salt) || v_ip);
begin
  perform pg_advisory_xact_lock(hashtext(p_bucket || v_who));
  delete from private.rate_events where created_at < now() - interval '1 day';
  if (select count(*) from private.rate_events
      where bucket = p_bucket and who = v_who and created_at > now() - p_window) >= p_max then
    raise exception 'Muitos envios seguidos. Aguarde alguns minutos e tente de novo.';
  end if;
  insert into private.rate_events (bucket, who) values (p_bucket, v_who);
end $$;
revoke all on function private.throttle(text, integer, interval) from public, anon, authenticated;

-- ───────────────────────── Catálogo ─────────────────────────
alter table public.gifts add column if not exists room text;
alter table public.gifts add column if not exists price_cents integer;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'gifts_room_check') then
    alter table public.gifts add constraint gifts_room_check
      check (room is null or room in ('sala','cozinha','jantar','quarto','banheiro','lavanderia'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'gifts_price_check') then
    alter table public.gifts add constraint gifts_price_check check (price_cents is null or price_cents between 1 and 100000000);
  end if;
end $$;

-- Quantidade 1: televisão e cuscuzeira por definição do casal; conchas e espátulas a confirmar no painel.
insert into public.gifts (category_id, name, description, quantity_total, room)
select c.id, s.name, s.description, 1, s.room
from (values
  ('Eletrodomésticos', 'Televisão', 'Para as noites de filme na sala.', 'sala'),
  ('Cozinha', 'Cuscuzeira', 'Para o cuscuz de todas as manhãs.', 'cozinha'),
  ('Cozinha', 'Conchas', 'Para servir com fartura.', 'cozinha'),
  ('Cozinha', 'Espátulas', 'Para o dia a dia da cozinha.', 'cozinha')
) s(category, name, description, room)
join public.gift_categories c on c.name = s.category
where not exists (select 1 from public.gifts g where g.name = s.name);

-- Conchas e espátulas viraram itens próprios; só troca o texto se ainda for o original.
update public.gifts set description = 'Para preparar receitas em casa.'
where name = 'Utensílios de cozinha' and description = 'Conchas, espátulas e similares.';

update public.gifts g set room = r.room
from (values
  ('Televisão','sala'),('Almofadas de sofá','sala'),('Tapete','sala'),('Ventilador','sala'),
  ('Chaleira elétrica','jantar'),('Pratos brancos','jantar'),('Talheres sem cabo','jantar'),('Xícaras brancas','jantar'),
  ('Copos de vidro','jantar'),('Jarra de suco','jantar'),('Garrafa térmica de café','jantar'),
  ('Airfryer tipo forno','cozinha'),('Liquidificador','cozinha'),('Sanduicheira','cozinha'),('Micro-ondas','cozinha'),
  ('Bebedouro','cozinha'),('Panela','cozinha'),('Panela de pressão','cozinha'),('Utensílios de cozinha','cozinha'),
  ('Tábua de cortar','cozinha'),('Potes','cozinha'),('Escorredor de louça','cozinha'),
  ('Roupa de cama de casal','quarto'),('Lençol','quarto'),('Fronha','quarto'),('Travesseiro','quarto'),('Cabides','quarto'),
  ('Lixeira','banheiro'),('Escova para vaso sanitário','banheiro'),
  ('Vassoura','lavanderia'),('Rodo','lavanderia'),('Balde','lavanderia'),('Pano de prato','lavanderia'),
  ('Varal para secar roupa','lavanderia'),('Pregadores','lavanderia'),('Ferro de passar roupa','lavanderia')
) r(name, room)
where g.name = r.name and g.room is null;

-- O estoque reservado só muda pelas funções. O casal edita as demais colunas pelo painel.
revoke insert, update, delete, truncate on public.gifts, public.gift_categories from anon, authenticated;
grant insert (name, description, category_id, room, quantity_total, price_cents, is_active) on public.gifts to authenticated;
grant update (name, description, category_id, room, quantity_total, price_cents, is_active, updated_at) on public.gifts to authenticated;
grant insert (name, sort_order), update (name, sort_order) on public.gift_categories to authenticated;

drop policy if exists "Admins read all gifts" on public.gifts;
create policy "Admins read all gifts" on public.gifts for select to authenticated using ((select private.is_admin()));
drop policy if exists "Admins insert gifts" on public.gifts;
create policy "Admins insert gifts" on public.gifts for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins update gifts" on public.gifts;
create policy "Admins update gifts" on public.gifts for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins insert categories" on public.gift_categories;
create policy "Admins insert categories" on public.gift_categories for insert to authenticated with check ((select private.is_admin()));
drop policy if exists "Admins update categories" on public.gift_categories;
create policy "Admins update categories" on public.gift_categories for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ───────────────────────── Reservas ─────────────────────────
alter table public.reservations add column if not exists request_id uuid;
create unique index if not exists reservations_request_idx on public.reservations (request_id) where request_id is not null;

revoke all on public.reservations from anon, authenticated;
grant select on public.reservations to authenticated;
drop policy if exists "Admins read reservations" on public.reservations;
create policy "Admins read reservations" on public.reservations for select to authenticated using ((select private.is_admin()));

-- Mesma lógica de antes (trava a linha do presente), com duas proteções a mais:
-- p_request_id torna a repetição segura quando a internet cai, e há limite por visitante.
create or replace function private.reserve_gift_v2(p_gift_id uuid, p_guest_name text, p_quantity integer, p_request_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_gift public.gifts%rowtype;
  v_id uuid;
  v_name text := trim(regexp_replace(coalesce(p_guest_name, ''), '\s+', ' ', 'g'));
begin
  if length(v_name) not between 2 and 120 then raise exception 'Informe um nome entre 2 e 120 caracteres.'; end if;
  if p_quantity is distinct from 1 then raise exception 'Cada confirmação reserva uma unidade por vez.'; end if;

  select * into v_gift from public.gifts where id = p_gift_id for update;
  if p_request_id is not null then
    select id into v_id from public.reservations where request_id = p_request_id and gift_id = p_gift_id;
    if found then return v_id; end if;
  end if;
  if v_gift.id is null or not v_gift.is_active then raise exception 'Presente não encontrado ou indisponível.'; end if;
  if v_gift.quantity_total - v_gift.quantity_reserved < p_quantity then raise exception 'Não há unidades suficientes disponíveis.'; end if;
  perform private.throttle('reserva', 12, interval '15 minutes');

  update public.gifts set quantity_reserved = quantity_reserved + p_quantity, updated_at = now() where id = p_gift_id;
  insert into public.reservations (gift_id, guest_name, quantity, status, request_id)
  values (p_gift_id, v_name, p_quantity, 'confirmed', p_request_id) returning id into v_id;
  return v_id;
end $$;
revoke all on function private.reserve_gift_v2(uuid, text, integer, uuid) from public;
grant execute on function private.reserve_gift_v2(uuid, text, integer, uuid) to anon, authenticated;

-- A assinatura antiga (3 parâmetros) continua valendo: o quarto é opcional.
drop function if exists public.reserve_gift(uuid, text, integer);
create or replace function public.reserve_gift(p_gift_id uuid, p_guest_name text, p_quantity integer default 1, p_request_id uuid default null)
returns uuid language sql security invoker set search_path = '' as $$
  select private.reserve_gift_v2(p_gift_id, p_guest_name, p_quantity, p_request_id)
$$;
revoke all on function public.reserve_gift(uuid, text, integer, uuid) from public;
grant execute on function public.reserve_gift(uuid, text, integer, uuid) to anon, authenticated;
drop function if exists private.reserve_gift_internal(uuid, text, integer);

create or replace function private.cancel_reservation(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v public.reservations%rowtype;
begin
  if not private.is_admin() then raise exception 'Acesso restrito.' using errcode = '42501'; end if;
  select * into v from public.reservations where id = p_id;
  if not found then raise exception 'Reserva não encontrada.'; end if;
  perform 1 from public.gifts where id = v.gift_id for update;
  update public.reservations set status = 'cancelled' where id = p_id and status = 'confirmed';
  if found then
    update public.gifts set quantity_reserved = quantity_reserved - v.quantity, updated_at = now() where id = v.gift_id;
  end if;
end $$;
revoke all on function private.cancel_reservation(uuid) from public;
grant execute on function private.cancel_reservation(uuid) to authenticated;
create or replace function public.admin_cancel_reservation(p_id uuid)
returns void language sql security invoker set search_path = '' as $$ select private.cancel_reservation(p_id) $$;
revoke all on function public.admin_cancel_reservation(uuid) from public, anon;
grant execute on function public.admin_cancel_reservation(uuid) to authenticated;

-- ───────────────────────── Configurações ─────────────────────────
create table if not exists public.site_settings (
  id boolean primary key default true check (id),
  pix_holder text not null default 'Tayanne' check (length(pix_holder) between 2 and 120),
  pix_bank text not null default 'Banco do Brasil' check (length(pix_bank) between 2 and 80),
  pix_key text not null default 'tayanne205@hotmail.com' check (length(pix_key) between 5 and 140),
  show_total boolean not null default false,
  event_at timestamptz not null default '2027-01-15 19:00:00-03',
  event_place text not null default 'Condomínio Ferrazzi' check (length(event_place) between 2 and 120),
  event_city text not null default 'São Luís/MA' check (length(event_city) between 2 and 80),
  map_url text check (map_url is null or map_url ~ '^https://'),
  texts jsonb not null default '{}' check (jsonb_typeof(texts) = 'object' and length(texts::text) < 8000),
  decor jsonb not null default '{}' check (jsonb_typeof(decor) = 'object' and length(decor::text) < 1000),
  -- Valor em que o porquinho chega ao tamanho máximo. Só o casal vê.
  piggy_full_cents integer not null default 300000 check (piggy_full_cents between 1000 and 100000000),
  updated_at timestamptz not null default now()
);
insert into public.site_settings default values on conflict do nothing;
alter table public.site_settings enable row level security;
revoke all on public.site_settings from anon, authenticated;
grant select (id, pix_holder, pix_bank, pix_key, show_total, event_at, event_place, event_city, map_url, texts, decor) on public.site_settings to anon;
grant select on public.site_settings to authenticated;
grant update (pix_holder, pix_bank, pix_key, show_total, event_at, event_place, event_city, map_url, texts, decor, piggy_full_cents, updated_at) on public.site_settings to authenticated;
drop policy if exists "Public reads settings" on public.site_settings;
create policy "Public reads settings" on public.site_settings for select to anon using (true);
drop policy if exists "Admins read settings" on public.site_settings;
create policy "Admins read settings" on public.site_settings for select to authenticated using ((select private.is_admin()));
drop policy if exists "Admins update settings" on public.site_settings;
create policy "Admins update settings" on public.site_settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

-- ───────────────────────── Cofrinho dos Sonhos ─────────────────────────
create table if not exists public.financial_contributions (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (length(trim(guest_name)) between 2 and 120),
  amount_cents integer not null check (amount_cents between 100 and 10000000),
  message text check (message is null or length(message) <= 500),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  payment_provider text not null default 'pix_manual',
  provider_transaction_id text,
  request_id uuid unique,
  created_at timestamptz not null default now(),
  informed_at timestamptz,
  confirmed_at timestamptz,
  confirmed_by uuid references auth.users(id) on delete set null,
  constraint contributions_confirmed_check check ((status = 'confirmed') = (confirmed_at is not null))
);
create index if not exists contributions_status_idx on public.financial_contributions (status, created_at desc);
create index if not exists contributions_confirmed_by_idx on public.financial_contributions (confirmed_by);
alter table public.financial_contributions enable row level security;
revoke all on public.financial_contributions from anon, authenticated;
grant select on public.financial_contributions to authenticated;
drop policy if exists "Admins read contributions" on public.financial_contributions;
create policy "Admins read contributions" on public.financial_contributions for select to authenticated using ((select private.is_admin()));

-- Estado público do porquinho: sempre recalculado a partir das contribuições confirmadas.
create table if not exists public.piggy_state (
  id boolean primary key default true check (id),
  growth numeric(3,2) not null default 0 check (growth between 0 and 1),
  confirmed_count integer not null default 0,
  total_cents bigint,  -- nulo enquanto o casal não quiser exibir o total
  updated_at timestamptz not null default now()
);
insert into public.piggy_state default values on conflict do nothing;
alter table public.piggy_state enable row level security;
revoke all on public.piggy_state from anon, authenticated;
grant select on public.piggy_state to anon, authenticated;
drop policy if exists "Public reads piggy" on public.piggy_state;
create policy "Public reads piggy" on public.piggy_state for select to anon, authenticated using (true);

create or replace function private.refresh_piggy()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_total bigint; v_count integer; v_set public.site_settings%rowtype;
begin
  perform 1 from public.piggy_state where id for update;
  select coalesce(sum(amount_cents), 0), count(*) into v_total, v_count from public.financial_contributions where status = 'confirmed';
  select * into v_set from public.site_settings where id;
  update public.piggy_state set growth = least(1, round(v_total::numeric / v_set.piggy_full_cents, 2)),
    confirmed_count = v_count, total_cents = case when v_set.show_total then v_total end, updated_at = now() where id;
  return null;
end $$;
revoke all on function private.refresh_piggy() from public, anon, authenticated;
drop trigger if exists contributions_piggy on public.financial_contributions;
create trigger contributions_piggy after insert or delete or update of status, amount_cents on public.financial_contributions
  for each statement execute function private.refresh_piggy();
drop trigger if exists settings_piggy on public.site_settings;
create trigger settings_piggy after update on public.site_settings for each statement execute function private.refresh_piggy();

create or replace function private.create_contribution(p_guest_name text, p_amount_cents integer, p_message text, p_request_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_name text := trim(regexp_replace(coalesce(p_guest_name, ''), '\s+', ' ', 'g'));
begin
  if length(v_name) not between 2 and 120 then raise exception 'Informe um nome entre 2 e 120 caracteres.'; end if;
  if p_amount_cents is null or p_amount_cents not between 100 and 10000000 then raise exception 'Informe um valor entre R$ 1 e R$ 100.000.'; end if;
  if length(coalesce(p_message, '')) > 500 then raise exception 'A mensagem pode ter até 500 caracteres.'; end if;
  if p_request_id is not null then
    select id into v_id from public.financial_contributions where request_id = p_request_id;
    if found then return v_id; end if;
  end if;
  perform private.throttle('contribuicao', 8, interval '15 minutes');
  insert into public.financial_contributions (guest_name, amount_cents, message, request_id)
  values (v_name, p_amount_cents, nullif(trim(p_message), ''), p_request_id)
  on conflict (request_id) do update set request_id = excluded.request_id returning id into v_id;
  return v_id;
end $$;

-- "Já fiz o Pix" só avisa o casal. Não muda o status nem conta no cofrinho.
create or replace function private.inform_pix(p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.financial_contributions set informed_at = coalesce(informed_at, now()) where id = p_id and status = 'pending';
end $$;

create or replace function private.review_contribution(p_id uuid, p_status text, p_amount_cents integer)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'Acesso restrito.' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('pending', 'confirmed', 'cancelled') then raise exception 'Status inválido.'; end if;
  update public.financial_contributions set status = p_status, amount_cents = coalesce(p_amount_cents, amount_cents),
    confirmed_at = case when p_status = 'confirmed' then coalesce(confirmed_at, now()) end,
    confirmed_by = case when p_status = 'confirmed' then coalesce(confirmed_by, (select auth.uid())) end
  where id = p_id;
  if not found then raise exception 'Contribuição não encontrada.'; end if;
end $$;

-- ───────────────────────── Bilhetes ─────────────────────────
-- O identificador completo (aleatório, 122 bits) funciona como chave do bilhete.
create or replace function private.get_ticket(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  select jsonb_build_object('kind', 'gift', 'id', r.id, 'guest', r.guest_name, 'gift', g.name, 'gift_id', g.id, 'status', r.status, 'date', r.created_at)
    into v from public.reservations r join public.gifts g on g.id = r.gift_id where r.id = p_id;
  if v is null then
    select jsonb_build_object('kind', 'money', 'id', c.id, 'guest', c.guest_name, 'amount_cents', c.amount_cents, 'status', c.status,
      'informed', c.informed_at is not null, 'date', coalesce(c.confirmed_at, c.created_at))
      into v from public.financial_contributions c where c.id = p_id;
  end if;
  return v;
end $$;

-- ───────────────────────── Mural de Carinho ─────────────────────────
create table if not exists public.guest_messages (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (length(trim(guest_name)) between 2 and 120),
  relationship text check (relationship is null or length(relationship) <= 80),
  message text not null check (length(trim(message)) between 2 and 1000),
  memory_story text check (memory_story is null or length(memory_story) <= 3000),
  category text check (category is null or category in ('lembranca', 'desejo', 'conselho', 'carinho', 'engracada')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  is_featured boolean not null default false,
  hearts integer not null default 0 check (hearts >= 0),
  request_id uuid unique,
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index if not exists messages_public_idx on public.guest_messages (status, published_at desc);
create table if not exists public.guest_message_reactions (
  message_id uuid not null references public.guest_messages(id) on delete cascade,
  visitor_id uuid not null,
  created_at timestamptz not null default now(),
  primary key (message_id, visitor_id)
);
alter table public.guest_messages enable row level security;
alter table public.guest_message_reactions enable row level security;
revoke all on public.guest_messages, public.guest_message_reactions from anon, authenticated;
grant select (id, guest_name, relationship, message, memory_story, category, is_featured, hearts, published_at, status) on public.guest_messages to anon;
grant select, delete, update (status, is_featured) on public.guest_messages to authenticated;
drop policy if exists "Public reads approved messages" on public.guest_messages;
create policy "Public reads approved messages" on public.guest_messages for select to anon, authenticated using (status = 'approved');
drop policy if exists "Admins read messages" on public.guest_messages;
create policy "Admins read messages" on public.guest_messages for select to authenticated using ((select private.is_admin()));
drop policy if exists "Admins update messages" on public.guest_messages;
create policy "Admins update messages" on public.guest_messages for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
drop policy if exists "Admins delete messages" on public.guest_messages;
create policy "Admins delete messages" on public.guest_messages for delete to authenticated using ((select private.is_admin()));

create or replace function private.stamp_message()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.status = 'approved' then new.published_at := coalesce(new.published_at, now()); end if;
  if new.status <> 'approved' then new.is_featured := false; end if;
  return new;
end $$;
revoke all on function private.stamp_message() from public, anon, authenticated;
drop trigger if exists messages_stamp on public.guest_messages;
create trigger messages_stamp before update on public.guest_messages for each row execute function private.stamp_message();

create or replace function private.send_message(p_guest_name text, p_message text, p_relationship text, p_story text, p_category text, p_request_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_name text := trim(regexp_replace(coalesce(p_guest_name, ''), '\s+', ' ', 'g'));
begin
  if length(v_name) not between 2 and 120 then raise exception 'Informe um nome entre 2 e 120 caracteres.'; end if;
  if length(trim(coalesce(p_message, ''))) not between 2 and 1000 then raise exception 'Escreva uma mensagem de até 1.000 caracteres.'; end if;
  if length(coalesce(p_story, '')) > 3000 then raise exception 'A história pode ter até 3.000 caracteres.'; end if;
  if length(coalesce(p_relationship, '')) > 80 then raise exception 'A relação com o casal pode ter até 80 caracteres.'; end if;
  if p_request_id is not null and exists (select 1 from public.guest_messages where request_id = p_request_id) then return; end if;
  perform private.throttle('mensagem', 5, interval '15 minutes');
  insert into public.guest_messages (guest_name, message, relationship, memory_story, category, request_id)
  values (v_name, trim(p_message), nullif(trim(p_relationship), ''), nullif(trim(p_story), ''), nullif(p_category, ''), p_request_id)
  on conflict (request_id) do nothing;
end $$;

create or replace function private.toggle_heart(p_message_id uuid, p_visitor_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_hearts integer;
begin
  if p_visitor_id is null then raise exception 'Visitante inválido.'; end if;
  perform 1 from public.guest_messages where id = p_message_id and status = 'approved' for update;
  if not found then raise exception 'Mensagem não encontrada.'; end if;
  perform private.throttle('coracao', 60, interval '15 minutes');
  delete from public.guest_message_reactions where message_id = p_message_id and visitor_id = p_visitor_id;
  if not found then insert into public.guest_message_reactions values (p_message_id, p_visitor_id); end if;
  update public.guest_messages set hearts = (select count(*) from public.guest_message_reactions where message_id = p_message_id)
  where id = p_message_id returning hearts into v_hearts;
  return v_hearts;
end $$;

-- ───────────────────────── Portas públicas das funções ─────────────────────────
revoke all on function private.create_contribution(text, integer, text, uuid), private.inform_pix(uuid), private.review_contribution(uuid, text, integer),
  private.get_ticket(uuid), private.send_message(text, text, text, text, text, uuid), private.toggle_heart(uuid, uuid) from public;
grant execute on function private.create_contribution(text, integer, text, uuid), private.inform_pix(uuid), private.get_ticket(uuid),
  private.send_message(text, text, text, text, text, uuid), private.toggle_heart(uuid, uuid) to anon, authenticated;
grant execute on function private.review_contribution(uuid, text, integer) to authenticated;

create or replace function public.create_contribution(p_guest_name text, p_amount_cents integer, p_message text default null, p_request_id uuid default null)
returns uuid language sql security invoker set search_path = '' as $$ select private.create_contribution(p_guest_name, p_amount_cents, p_message, p_request_id) $$;
create or replace function public.inform_pix(p_id uuid)
returns void language sql security invoker set search_path = '' as $$ select private.inform_pix(p_id) $$;
create or replace function public.get_ticket(p_id uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$ select private.get_ticket(p_id) $$;
create or replace function public.send_message(p_guest_name text, p_message text, p_relationship text default null, p_story text default null, p_category text default null, p_request_id uuid default null)
returns void language sql security invoker set search_path = '' as $$ select private.send_message(p_guest_name, p_message, p_relationship, p_story, p_category, p_request_id) $$;
create or replace function public.toggle_heart(p_message_id uuid, p_visitor_id uuid)
returns integer language sql security invoker set search_path = '' as $$ select private.toggle_heart(p_message_id, p_visitor_id) $$;
create or replace function public.admin_review_contribution(p_id uuid, p_status text, p_amount_cents integer default null)
returns void language sql security invoker set search_path = '' as $$ select private.review_contribution(p_id, p_status, p_amount_cents) $$;

revoke all on function public.create_contribution(text, integer, text, uuid), public.inform_pix(uuid), public.get_ticket(uuid),
  public.send_message(text, text, text, text, text, uuid), public.toggle_heart(uuid, uuid), public.admin_review_contribution(uuid, text, integer) from public, anon, authenticated;
grant execute on function public.create_contribution(text, integer, text, uuid), public.inform_pix(uuid), public.get_ticket(uuid),
  public.send_message(text, text, text, text, text, uuid), public.toggle_heart(uuid, uuid) to anon, authenticated;
grant execute on function public.admin_review_contribution(uuid, text, integer) to authenticated;

-- ───────────────────────── Tempo real ─────────────────────────
do $$ begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'piggy_state') then
    alter publication supabase_realtime add table public.piggy_state;
  end if;
end $$;

commit;
