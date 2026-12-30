-- BUILD — Atualização segura das quantidades do catálogo de presentes
-- Alvo: projeto CASA NOVA (nhkdspiqyveiqepzmaem)
-- Atualiza somente o estoque total. Nenhuma reserva existente é removida,
-- cancelada ou alterada. Se já houver mais reservas que a nova meta,
-- mantém o total no mínimo igual ao reservado para não invalidar escolhas.

with metas(nome, quantidade) as (
  values
    ('Cabides', 3),
    ('Roupa de cama de casal', 4),
    ('Lençol', 4),
    ('Toalha', 3),
    ('Toalha de banho', 3),
    ('Fronha', 4)
),
alvos as (
  select g.id,
         greatest(g.quantity_reserved, m.quantidade) as novo_total
  from public.gifts g
  join metas m on lower(trim(g.name)) = lower(trim(m.nome))
)
update public.gifts g
set quantity_total = a.novo_total,
    updated_at = now()
from alvos a
where g.id = a.id
  and g.quantity_total is distinct from a.novo_total;
