# Chá de Casa Nova — Tayanne & Mikael

Site para o chá de casa nova em **08/01/2027**, no **Condomínio Ferrazzi — São Luís/MA**.

## Stack
- React 18 + TypeScript + Vite
- Supabase JS v2 (dependência preparada)
- CSS responsivo, mobile-first

## Desenvolvimento
```bash
npm install
cp .env.example .env.local
npm run dev
```

Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` com os dados públicos do projeto CASA NOVA. Nunca exponha a chave service_role no navegador.

## BUILD 001 — Fundação visual
- Homepage editorial em tons marfim, sálvia e verde profundo.
- Data e local do evento.
- Catálogo inicial organizado por categorias.
- Busca e filtros.
- Modal de escolha e bilhete imprimível.

**Importante:** nesta build, catálogo e escolhas são demonstrativos e ficam apenas no estado local do navegador. Nenhuma reserva real é criada, persistida ou sincronizada entre convidados. Não publicar como sistema de reservas até concluir a integração transacional com Supabase.

## Publicação Cloudflare Pages
- Build command: `npm run build`
- Output directory: `dist`
- Root directory: `/`

## Próximas etapas
1. Aplicar migração inicial no projeto Supabase CASA NOVA.
2. Implementar RPC transacional segura para reserva concorrente da última unidade.
3. Integrar catálogo e disponibilidade com Supabase.
4. Criar painel administrativo protegido.
5. Testar concorrência, RLS, acessibilidade e experiência mobile.
