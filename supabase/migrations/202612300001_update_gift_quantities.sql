-- BUILD — Atualização das quantidades do catálogo de presentes
-- Alvo: projeto CASA NOVA (nhkdspiqyveiqepzmaem)
-- Ajusta somente quantity_total; reservas existentes são preservadas.

do $$
declare
  v record;
begin
  for v in
    select g.name, g.quantity_reserved, x.quantity_total as nova_quantidade
    from public.gifts g
    join (values
      ('Cabides', 3),
      ('Roupa de cama de casal', 4),
      ('Lençol', 4),
      ('Toalha', 3),
      ('Fronha', 4)
    ) as x(name, quantity_total)
      on lower(trim(g.name)) = lower(trim(x.name))
  loop
    if v.quantity_reserved > v.nova_quantidade then
      raise exception 'Não foi possível reduzir % para %: já existem % unidades reservadas.',
        v.name, v.nova_quantidade, v.quantity_reserved;
    end if;
  end loop;

  update public.gifts g
  set quantity_total = x.quantity_total,
      updated_at = now()
  from (values
    ('Cabides', 3),
    ('Roupa de cama de casal', 4),
    ('Lençol', 4),
    ('Toalha', 3),
    ('Fronha', 4)
  ) as x(name, quantity_total)
  where lower(trim(g.name)) = lower(trim(x.name));
end $$;
