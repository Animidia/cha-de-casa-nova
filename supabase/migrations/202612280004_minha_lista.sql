-- Ajustes do catálogo pedidos pelo casal e reserva de vários presentes de uma vez ("Minha lista").
-- Projeto-alvo: CASA NOVA (nhkdspiqyveiqepzmaem). Aplicar depois de 202612280003.
-- Não apaga nada: presentes retirados ficam ocultos, e reservas já feitas continuam registradas.
-- Pode ser executada mais de uma vez: os ajustes do catálogo só acontecem na primeira.

begin;

do $$ begin
  if to_regprocedure('private.reserve_gift_v2(uuid,text,integer,uuid)') is null then
    raise exception 'Execute antes a migração 202612280003_the_living_home.sql.';
  end if;
end $$;

create table if not exists private.data_changes (name text primary key, applied_at timestamptz not null default now());
alter table private.data_changes enable row level security;
revoke all on private.data_changes from public, anon, authenticated;

-- ───────────────────────── Catálogo ─────────────────────────
do $$ begin
  insert into private.data_changes (name) values ('202612280004') on conflict do nothing;
  if not found then return; end if;

  -- Se já houver mais reservas do que o novo total, o total fica igual ao que já foi reservado.
  update public.gifts g set quantity_total = greatest(n.total, g.quantity_reserved), updated_at = now()
  from (values ('Lençol', 2), ('Roupa de cama de casal', 2), ('Cabides', 4), ('Tapete', 2), ('Potes', 4),
    ('Jarra de suco', 3), ('Talheres sem cabo', 1), ('Lixeira', 2)) n(name, total)
  where g.name = n.name;
  update public.gifts set name = 'Jarra de suco com tampa', updated_at = now() where name = 'Jarra de suco';

  update public.gifts set is_active = false, updated_at = now()
  where name in ('Chaleira elétrica', 'Escova para vaso sanitário', 'Pregadores', 'Vassoura', 'Rodo');

  insert into public.gifts (category_id, name, description, quantity_total, room)
  select c.id, 'Toalha de banho', 'Branca ou marrom-clara.', 1, 'banheiro'
  from public.gift_categories c where c.name = 'Quarto & banho'
    and not exists (select 1 from public.gifts where name = 'Toalha de banho');
end $$;

-- ───────────────────────── Reserva de vários presentes ─────────────────────────
alter table public.reservations add column if not exists order_id uuid;
create index if not exists reservations_order_idx on public.reservations (order_id) where order_id is not null;

-- Tudo ou nada: se um item não tiver mais saldo, nenhum é reservado e a pessoa ajusta a lista.
-- p_request_id identifica o pedido: repetir após queda de internet devolve o mesmo, sem duplicar.
create or replace function private.reserve_gifts(p_items jsonb, p_guest_name text, p_request_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_name text := trim(regexp_replace(coalesce(p_guest_name, ''), '\s+', ' ', 'g'));
  v_ids uuid[];
  v_units bigint;
  v_missing text;
begin
  if length(v_name) not between 2 and 120 then raise exception 'Informe um nome entre 2 e 120 caracteres.'; end if;
  if p_request_id is null or p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) not between 1 and 40 then
    raise exception 'Escolha pelo menos um presente.';
  end if;
  if exists (select 1 from jsonb_to_recordset(p_items) i(gift_id uuid, quantity integer) where i.gift_id is null or i.quantity is null or i.quantity not between 1 and 20) then
    raise exception 'Quantidade inválida.';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text, 0));
  if exists (select 1 from public.reservations where order_id = p_request_id) then return p_request_id; end if;

  select array_agg(distinct i.gift_id), sum(i.quantity) into v_ids, v_units from jsonb_to_recordset(p_items) i(gift_id uuid, quantity integer);
  if v_units > 20 then raise exception 'Cada confirmação aceita até 20 unidades. Divida sua lista em duas.'; end if;
  perform private.throttle('lista', 6, interval '15 minutes');

  -- Trava sempre na mesma ordem, para duas listas simultâneas não se bloquearem.
  perform 1 from public.gifts where id = any (v_ids) order by id for update;

  select string_agg(coalesce(g.name, 'um presente retirado'), ', ' order by g.name) into v_missing
  from (select i.gift_id, sum(i.quantity) q from jsonb_to_recordset(p_items) i(gift_id uuid, quantity integer) group by 1) i
  left join public.gifts g on g.id = i.gift_id
  where g.id is null or not g.is_active or g.quantity_total - g.quantity_reserved < i.q;
  if v_missing is not null then
    raise exception 'Nada foi reservado ainda, porque não há mais a quantidade escolhida de: %. Ajuste e confirme de novo.', v_missing;
  end if;

  update public.gifts g set quantity_reserved = g.quantity_reserved + i.q, updated_at = now()
  from (select i.gift_id, sum(i.quantity)::integer q from jsonb_to_recordset(p_items) i(gift_id uuid, quantity integer) group by 1) i
  where g.id = i.gift_id;
  insert into public.reservations (gift_id, guest_name, quantity, status, order_id)
  select i.gift_id, v_name, sum(i.quantity)::integer, 'confirmed', p_request_id
  from jsonb_to_recordset(p_items) i(gift_id uuid, quantity integer) group by i.gift_id;
  return p_request_id;
end $$;
revoke all on function private.reserve_gifts(jsonb, text, uuid) from public;
grant execute on function private.reserve_gifts(jsonb, text, uuid) to anon, authenticated;

create or replace function public.reserve_gifts(p_items jsonb, p_guest_name text, p_request_id uuid)
returns uuid language sql security invoker set search_path = '' as $$ select private.reserve_gifts(p_items, p_guest_name, p_request_id) $$;
revoke all on function public.reserve_gifts(jsonb, text, uuid) from public;
grant execute on function public.reserve_gifts(jsonb, text, uuid) to anon, authenticated;

-- O bilhete passa a aceitar o código de uma lista, com todos os presentes dela.
create or replace function private.get_ticket(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v jsonb;
begin
  with r as (
    select r.*, g.name from public.reservations r join public.gifts g on g.id = r.gift_id where r.id = p_id or r.order_id = p_id
  ), ativos as (
    select * from r where status = 'confirmed' or not exists (select 1 from r where status = 'confirmed')
  )
  select jsonb_build_object('kind', 'gift', 'id', p_id, 'guest', min(guest_name), 'gift', string_agg(name, ', ' order by name),
    'gifts', jsonb_agg(jsonb_build_object('name', name, 'quantity', quantity) order by name), 'status', min(status), 'date', min(created_at))
    into v from ativos having count(*) > 0;
  if v is null then
    select jsonb_build_object('kind', 'money', 'id', c.id, 'guest', c.guest_name, 'amount_cents', c.amount_cents, 'status', c.status,
      'informed', c.informed_at is not null, 'date', coalesce(c.confirmed_at, c.created_at))
      into v from public.financial_contributions c where c.id = p_id;
  end if;
  return v;
end $$;

commit;
