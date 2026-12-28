# Chá de Casa Nova — Tayanne & Mikael

Site para o chá de casa nova em **08/01/2027**, no **Condomínio Ferrazzi — São Luís/MA**.

## Stack
- React 18 + TypeScript + Vite
- Supabase JS v2
- CSS responsivo, mobile-first

## Desenvolvimento
```bash
npm install
cp .env.example .env.local
npm run dev
```
Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com a URL e a chave publicável do projeto CASA NOVA. Nunca exponha a chave `service_role` no navegador.

## BUILD 002 — Supabase & reservas transacionais
- Catálogo e categorias carregados do Supabase.
- Disponibilidade sincronizada por Supabase Realtime.
- Reserva via RPC transacional com bloqueio da linha do presente.
- Bilhete com identificador da reserva.
- Seed idempotente do catálogo inicial com quantidades para itens repetíveis.
- Reservas sem leitura pública; sem INSERT/UPDATE direto pelo navegador.

## Migrações
Execute no SQL Editor do projeto `nhkdspiqyveiqepzmaem`, nesta ordem:
1. `supabase/migrations/202612280001_initial_schema.sql`
2. `supabase/migrations/202612280002_transactional_reservations.sql`

A função `public.reserve_gift` usa privilégios controlados para gravar reservas: execute foi revogado de PUBLIC e authenticated e concedido somente a anon. O corpo valida nome, quantidade, disponibilidade e faz lock da linha antes de incrementar o contador. Não há endpoint público para listar nomes de convidados.

## Variáveis de ambiente
No Cloudflare Pages, configure:
- `VITE_SUPABASE_URL=https://nhkdspiqyveiqepzmaem.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = chave publishable/anon do projeto.

Nunca configure service_role no frontend.

## Cloudflare Pages
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/`

## Limites conhecidos desta build
- A integração de catálogo/reservas está implementada, mas só funcionará depois de aplicar as duas migrações e configurar as variáveis.
- Painel administrativo, cancelamento/estorno, proteção anti-spam/rate limiting e testes automatizados de concorrência ficam para a próxima etapa.
- O bilhete é exibido após a resposta de sucesso da RPC; não é prova de pagamento ou entrega.
