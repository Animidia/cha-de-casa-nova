-- BUILD 002 — reservas públicas transacionais e seed do catálogo
-- Aplicar depois de 202612280001_initial_schema.sql no projeto CASA NOVA.

-- A lista de presentes é pública; reservas nunca são consultáveis anonimamente.
revoke all on public.reservations from anon, authenticated;
grant select on public.gift_categories, public.gifts to anon, authenticated;

-- A função é o único caminho de escrita público. SECURITY DEFINER é necessário
-- porque anon não recebe INSERT/UPDATE direto nas tabelas. O corpo é restrito,
-- valida entradas, bloqueia a linha do presente e só grava uma reserva.
create schema if not exists private;

-- Implementação privilegiada em schema NÃO exposto pela Data API.
create or replace function private.reserve_gift_internal(
  p_gift_id uuid,
  p_guest_name text,
  p_quantity integer
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_gift public.gifts%rowtype;
  v_reservation_id uuid;
  v_name text := trim(coalesce(p_guest_name, ''));
begin
  if length(v_name) not between 2 and 120 then
    raise exception 'Informe um nome entre 2 e 120 caracteres.';
  end if;
  if p_quantity is distinct from 1 then
    raise exception 'Cada confirmação reserva uma unidade por vez.';
  end if;

  select * into v_gift
  from public.gifts
  where id = p_gift_id and is_active = true
  for update;

  if not found then
    raise exception 'Presente não encontrado ou indisponível.';
  end if;
  if v_gift.quantity_total - v_gift.quantity_reserved < p_quantity then
    raise exception 'Não há unidades suficientes disponíveis.';
  end if;

  update public.gifts
  set quantity_reserved = quantity_reserved + p_quantity,
      updated_at = now()
  where id = p_gift_id;

  insert into public.reservations(gift_id, guest_name, quantity, status)
  values (p_gift_id, v_name, p_quantity, 'confirmed')
  returning id into v_reservation_id;

  return v_reservation_id;
end;
$$;

revoke all on function private.reserve_gift_internal(uuid,text,integer) from public;
grant usage on schema private to anon;
grant execute on function private.reserve_gift_internal(uuid,text,integer) to anon;

-- Endpoint RPC público sem privilégios próprios: apenas encaminha para a
-- rotina privada, que valida todos os parâmetros e serializa reservas por linha.
create or replace function public.reserve_gift(
  p_gift_id uuid,
  p_guest_name text,
  p_quantity integer default 1
)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select private.reserve_gift_internal(p_gift_id,p_guest_name,p_quantity)
$$;

revoke all on function public.reserve_gift(uuid,text,integer) from public, authenticated;
grant execute on function public.reserve_gift(uuid,text,integer) to anon;

-- Seed idempotente: presentes repetíveis têm quantidade maior que 1.
insert into public.gift_categories(name,sort_order) values
  ('Eletrodomésticos',1),('Cozinha',2),('Mesa posta',3),
  ('Quarto & banho',4),('Sala',5),('Conforto',6),
  ('Organização',7),('Lavanderia',8)
on conflict(name) do nothing;

with seed(category,name,description,qty) as (
  values
  ('Eletrodomésticos','Airfryer tipo forno','Para nossas receitas.',1),
  ('Eletrodomésticos','Liquidificador','Um essencial para a cozinha.',1),
  ('Eletrodomésticos','Chaleira elétrica','Para nossos momentos de café.',1),
  ('Eletrodomésticos','Sanduicheira','Praticidade para o dia a dia.',1),
  ('Eletrodomésticos','Micro-ondas','Mais praticidade para a rotina.',1),
  ('Eletrodomésticos','Bebedouro','Para nossa casa.',1),
  ('Cozinha','Panela','Para preparar muitas histórias.',1),
  ('Cozinha','Panela de pressão','Um item essencial na cozinha.',1),
  ('Cozinha','Utensílios de cozinha','Conchas, espátulas e similares.',2),
  ('Cozinha','Tábua de cortar','Para o preparo das refeições.',1),
  ('Cozinha','Potes','Para organizar a cozinha.',3),
  ('Mesa posta','Pratos brancos','Conjunto ou unidades.',6),
  ('Mesa posta','Talheres sem cabo','Para servir com carinho.',2),
  ('Mesa posta','Xícaras brancas','Para compartilhar um café.',4),
  ('Mesa posta','Copos de vidro','Conjunto ou unidades.',6),
  ('Mesa posta','Jarra de suco','Para receber com carinho.',1),
  ('Mesa posta','Garrafa térmica de café','Para manter o café quentinho.',1),
  ('Mesa posta','Escorredor de louça','Para a rotina da cozinha.',1),
  ('Quarto & banho','Roupa de cama de casal','Conforto para nosso cantinho.',1),
  ('Quarto & banho','Lençol','Para nossa cama.',1),
  ('Quarto & banho','Fronha','Para completar o enxoval.',2),
  ('Quarto & banho','Travesseiro','Um toque a mais de aconchego.',2),
  ('Sala','Almofadas de sofá','Para deixar a sala acolhedora.',2),
  ('Sala','Tapete','Para completar nosso espaço.',1),
  ('Conforto','Ventilador','Para os dias mais quentes.',1),
  ('Organização','Vassoura','Para cuidar do nosso cantinho.',1),
  ('Organização','Rodo','Para cuidar do nosso cantinho.',1),
  ('Organização','Balde','Para a limpeza da casa.',1),
  ('Organização','Pano de prato','Item útil para a cozinha.',4),
  ('Organização','Lixeira','Para organizar a casa.',1),
  ('Organização','Escova para vaso sanitário','Para o banheiro.',1),
  ('Lavanderia','Varal para secar roupa','Para organizar a lavanderia.',1),
  ('Lavanderia','Pregadores','Para estender as roupas.',2),
  ('Lavanderia','Ferro de passar roupa','Um aliado na rotina.',1),
  ('Lavanderia','Cabides','Para organizar as roupas.',6)
)
insert into public.gifts(category_id,name,description,quantity_total)
select c.id,s.name,s.description,s.qty
from seed s join public.gift_categories c on c.name=s.category
where not exists (select 1 from public.gifts g where g.name=s.name);

-- Supabase Realtime precisa da tabela na publication para propagar atualizações.
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'gifts'
  ) then
    alter publication supabase_realtime add table public.gifts;
  end if;
end $$;
