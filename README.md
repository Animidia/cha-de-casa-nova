# Chá de casa nova de Tayanne & Mikael

Site do chá de casa nova: **15/01/2027**, Condomínio Ferrazzi, São Luís/MA.

## Conceito (BUILD 003)

**A casa em maquete.** O convite se abre por um arco e a rolagem leva o convidado para dentro da sala. Os presentes são peças de gesso; quando alguém escolhe um, ele ganha a cor sálvia. No fim, a mesma sala da entrada aparece pronta.

As imagens são renderizações originais, feitas com os scripts de `tools/maquete` (Blender). Eles não entram no site publicado.

## Onde mudar as coisas

| Para mudar | Arquivo |
| --- | --- |
| Data, horário, local, mapa, texto do convite | `src/config/evento.ts` |
| Cores, letras, espaços, velocidade das animações | `src/styles/tokens.css` |
| Presentes e quantidades | tabela `gifts` no Supabase |
| Ligação entre nome do presente e imagem | `src/lib/presentes.ts` |

Um presente novo sem imagem própria aparece com sua inicial até ganhar uma peça.

## Estrutura

- `src/components`: uma parte da página por arquivo (Entrada, Carta, Contagem, Local, Catalogo, Reserva, Encerramento)
- `src/hooks`: catálogo em tempo real e animações de rolagem
- `src/lib`: Supabase, reserva, bilhete e regras do catálogo, com testes
- `supabase/migrations`: banco (sem alterações na BUILD 003)

## Desenvolvimento

```bash
npm install
cp .env.example .env.local   # preencha a chave publishable/anon
npm run dev
npm test
npm run build
```

## Supabase (projeto CASA NOVA, `nhkdspiqyveiqepzmaem`)

Migrações, nesta ordem:
1. `202612280001_initial_schema.sql`
2. `202612280002_transactional_reservations.sql`

A única escrita pública é a RPC `reserve_gift`, que trava a linha do presente antes de reservar. Visitantes não leem a tabela de reservas. Nunca use a chave `service_role` no site.

## Cloudflare Pages

- Build command: `npm run build`
- Output directory: `dist`
- Variáveis: `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`
- Opcional: `VITE_SITE_URL`, se houver domínio próprio (usada na prévia do link no WhatsApp)

## Limites conhecidos

- Não há painel administrativo nem cancelamento pelo site: use o painel do Supabase. Ao cancelar uma reserva, diminua também `quantity_reserved` do presente.
- Não há proteção contra reservas em massa feitas por robôs.
