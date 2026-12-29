# Chá de casa nova de Tayanne & Mikael

**A casa que construímos juntos.** 15 de janeiro de 2027, 19h, Condomínio Ferrazzi, São Luís/MA.

React 18, TypeScript, Vite, Supabase e Cloudflare Pages.

## Ativar as áreas novas no Supabase (uma vez)

Projeto **CASA NOVA**, `nhkdspiqyveiqepzmaem`. Confira o nome do projeto antes de executar.

1. Abra **SQL Editor** e execute, nesta ordem, `supabase/migrations/202612280003_the_living_home.sql` e `supabase/migrations/202612280004_minha_lista.sql`: cole todo o conteúdo e clique em **Run**. Reservas existentes continuam lá. Se uma delas der erro, nada dela é gravado.
2. Em **Authentication > Users**, clique em **Add user** e crie um usuário para cada um de vocês, com e-mail e uma senha forte. Marque a opção de confirmar o e-mail automaticamente.
3. De volta ao **SQL Editor**, troque os e-mails abaixo e execute:

   ```sql
   insert into private.admins (user_id)
   select id from auth.users where email in ('email-da-tayanne', 'email-do-mikael')
   on conflict do nothing;
   ```

4. Em **Authentication > Sign In / Providers**, desative **Allow new users to sign up**. É uma proteção extra: mesmo com cadastro aberto, só quem está em `private.admins` administra.
5. Entre em `https://SEU-SITE/#/painel`.

Se o banco for novo, execute antes as migrações `202612280001` e `202612280002`, nessa ordem.
Até o passo 1, o site funciona com a lista antiga e mostra "abre em breve" no cofrinho e no mural. Se a 003 já foi executada, basta a 004.

## Endereços

| Endereço | O que é |
| --- | --- |
| `#/inicio` e `#/casa` | Página inicial e maquete interativa |
| `#/presentes` | Lista completa, por categoria ou ambiente |
| `#/lista` | Minha lista: o convidado junta várias peças e reserva tudo de uma vez |
| `#/cofrinho` | Contribuição por Pix |
| `#/mural` | Mural de Carinho; `#/mural/ID` abre uma mensagem |
| `#/bilhete/ID` | Bilhete do convidado. Quem tem o link vê o bilhete |
| `#/painel` | Área do casal |

## Como o dinheiro funciona

O site não recebe pagamento. O convidado registra o valor (fica **pendente**), copia a chave e faz o Pix no próprio banco. "Já fiz o Pix" só avisa vocês. Depois de ver o valor no extrato, confirmem em **Painel > Cofrinho**: só então o porquinho cresce e o bilhete é liberado.

O tamanho do porquinho vai de 0 a 1: total confirmado dividido pelo valor em "tamanho máximo" (inicialmente R$ 3.000, ajustável no painel e invisível para convidados).

## Como a Minha lista funciona

Pôr um presente na lista não reserva nada: ela fica só no aparelho do convidado. Ao confirmar, o banco reserva **tudo ou nada**. Se alguém tiver escolhido um item antes, o site mostra qual foi, e a pessoa ajusta e confirma de novo. São até 20 unidades por confirmação, com um único bilhete.

Presentes retirados ficam ocultos, não apagados: para trazer de volta, marque **Mostrar no site** no painel. Na maquete, só aparecem as peças que foram modeladas nela.

## Onde mudar as coisas

Presentes, preços, quantidades, Pix, textos, data, local e luz da maquete: no painel. O resto:

| Para mudar | Arquivo |
| --- | --- |
| Valores oficiais usados se o banco estiver fora do ar | `src/config/site.ts` |
| Cores, letras, espaços e animações | `src/styles/tokens.css` |
| Ligação entre o nome do presente e a imagem | `src/lib/presentes.ts` |

Um presente novo, sem imagem própria, aparece com a inicial na lista e no ambiente escolhido, mas não como objeto 3D.

## Estrutura

- `src/pages`: uma página por arquivo; o painel é carregado só quando aberto
- `src/components`: abertura, casa interativa, reserva, bilhete, porquinho e demais partes
- `src/lib/api.ts`: toda a conversa com o Supabase
- `src/config/maquete.json`: posição de cada peça, gerada por `tools/maquete/recortar.py`
- `tools/maquete`: scripts das imagens 3D (Blender). Não entram no site publicado

## Segurança

- Toda escrita de convidado passa por funções no banco, com validação e limite por visitante. Do IP guarda-se só um resumo irreversível, apagado após um dia.
- Reserva e contribuição levam um código único: repetir após queda de internet não duplica.
- Reservas, contribuições e mensagens pendentes só são lidas por administradores.
- Nunca use a chave `service_role` no site.

## Desenvolvimento e publicação

```bash
npm install
cp .env.example .env.local   # URL e chave publishable/anon do CASA NOVA
npm run dev
npm test
npm run build
```

Cloudflare Pages: comando `npm run build`, pasta `dist`, variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. Opcional: `VITE_SITE_URL`, se houver domínio próprio (prévia do link no WhatsApp).
