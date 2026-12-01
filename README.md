# Uchôa Feedz

Rede de interação interna da Uchôa Construções: mural da empresa, reconhecimentos, comemorações e comunicados.

## Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com) e [shadcn/ui](https://ui.shadcn.com)
- [Supabase](https://supabase.com) (Postgres, autenticação e armazenamento)

## Como rodar

Em desenvolvimento, o app usa um Supabase local, em Docker, e nunca o banco de produção.

1. Instale as dependências e abra o [Docker Desktop](https://www.docker.com/products/docker-desktop/):

   ```bash
   npm install
   ```

2. Suba o Supabase local. Na primeira vez ele baixa as imagens, o que leva alguns minutos. Ele roda todas as migrations de `supabase/migrations/` e os dados de exemplo:

   ```bash
   npx supabase start
   ```

3. Crie o `.env.development.local` com os endereços locais. No `npm run dev`, ele tem prioridade sobre o `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
   SUPABASE_SECRET_KEY=sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz
   ```

   Essas são as chaves padrão de todo Supabase local, e `npx supabase status` mostra as mesmas. Elas não servem para nada fora da sua máquina.

4. Inicie o servidor de desenvolvimento e acesse [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

5. Entre com `rh@demo.uchoa.local` e a senha `uchoa-local`, uma conta de RH que só existe no banco local.

No dia a dia:

- `npx supabase db reset` apaga o banco local e roda de novo as migrations e os dados de exemplo. Use depois de criar uma migration.
- `npm run db:types` atualiza `src/lib/supabase/database.types.ts` a partir do banco local. Rode depois de cada migration e faça commit do arquivo: é ele que faz o TypeScript reclamar quando o código usa uma tabela ou coluna que não existe.
- Os e-mails de convite e de nova senha não saem da máquina: aparecem no Mailpit, em [http://127.0.0.1:54324](http://127.0.0.1:54324).
- O Supabase Studio local fica em [http://127.0.0.1:54323](http://127.0.0.1:54323).
- `npx supabase stop` desliga tudo e mantém os dados.
- Trocar a foto de perfil não funciona no banco local, porque o banco só aceita fotos com endereço `https://...supabase.co`.

O Supabase CLI também lê o `.env.local`, e cada linha dele precisa estar no formato `NOME=valor`.

O `.env.local` continua apontando para a produção e é usado pelo `npm run build` e pelo `npm run deploy`. Para criá-lo, copie `.env.example` e preencha com a URL e a chave publicável do projeto (em *Project Settings → API Keys*). A `SUPABASE_SECRET_KEY` é opcional: só é necessária para o RH enviar convites pelo painel. Ela dá acesso total ao banco, então fica só no servidor (nunca com o prefixo `NEXT_PUBLIC_`) e nunca vai para o Git.

Para rodar os testes, use `npm test`. Os testes das regras de acesso do banco (quem vê e quem altera o quê) ficam em `supabase/tests/` e rodam com o Supabase local no ar: `npx supabase test db`.

## Configuração do Supabase

1. **Banco de dados:** rode os arquivos de `supabase/migrations/`, em ordem, no *SQL Editor* do projeto.
2. **Cadastro fechado:** em *Authentication → Sign In / Providers*, desative **Allow new users to sign up**. Só entra quem o RH convidar.
3. **URL do site:** em *Authentication → URL Configuration*, defina **Site URL** (em desenvolvimento, `http://localhost:3000`).
4. **E-mail de convite:** em *Authentication → Email Templates → Invite user*, troque o link do convite por:

   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">Aceitar convite</a>
   ```

5. **E-mail de nova senha:** em *Authentication → Email Templates → Reset password*, troque o link por:

   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery">Criar nova senha</a>
   ```

   Quem esquece a senha pede o link em **Esqueci minha senha**, na tela de login, e cria a nova senha pelo link do e-mail.

## Deploy

O Uchôa Feedz roda no Cloudflare Workers, em [uchoa-feedz.matheushclope.workers.dev](https://uchoa-feedz.matheushclope.workers.dev).

Todo push na `main` é publicado sozinho, depois que o CI passa. Em seguida, o workflow confere se `/login` responde. Se não responder, ele falha e avisa no GitHub.

Para isso, o repositório precisa, em *Settings → Secrets and variables → Actions*:

- **Secret** `CLOUDFLARE_API_TOKEN`: um token criado em *Cloudflare → My Profile → API Tokens* com o modelo **Edit Cloudflare Workers**.
- **Variáveis** `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Para publicar na mão, com o `.env.local` preenchido, rode `npm run deploy`. Para voltar à versão anterior, rode `npx wrangler rollback`.

Em produção:

- A `SUPABASE_SECRET_KEY` fica como secret do Worker: `npx wrangler secret put SUPABASE_SECRET_KEY`.
- No Supabase, o **Site URL** precisa ser a URL de produção, senão os links dos convites apontam para o lugar errado.

## Como convidar uma pessoa

Na aba **RH** do Uchôa Feedz (só para admins), preencha o e-mail em **Convidar pessoa**. Isso exige a `SUPABASE_SECRET_KEY` configurada no servidor.

Sem a chave, convide pelo Supabase: em *Authentication → Users*, clique em **Add user → Send invitation** e informe o e-mail.

Nos dois casos, a pessoa recebe o convite, define o nome e a senha na tela de boas-vindas e já cai no Uchôa Feedz.

> O servidor de e-mail padrão do Supabase só envia para membros da equipe do projeto e tem limite de poucos e-mails por hora. Para convidar o pessoal do escritório, configure um SMTP próprio em *Project Settings → Authentication → SMTP Settings*. Enquanto isso, dá para usar **Add user → Create new user**, que cria a conta já com uma senha.

## Dados que o RH mantém

Na aba **RH**, clique em **Editar** ao lado de cada pessoa. O RH preenche:

- **job_title:** o cargo, exibido nas publicações e nos elogios.
- **birth_date:** a data de nascimento. Só o dia e o mês aparecem nas comemorações, nunca o ano.
- **hire_date:** a data de admissão, usada para os aniversários de empresa ("3 anos de Uchôa").
- **role:** `admin` para quem pode publicar comunicados, fixar publicações no topo e excluir qualquer publicação. O padrão é `member`.

No painel, `role` aparece como **Permissão**. Um admin não consegue tirar a própria permissão, para o RH nunca ficar sem acesso. O primeiro admin precisa ser criado pelo *SQL Editor*:

```sql
update public.profiles set role = 'admin' where email = 'pessoa@empresa.com.br';
```

## Dados de exemplo

O banco local já sobe com eles. Para testar outro projeto Supabase com movimento, rode `supabase/seed/demo-data.sql` no *SQL Editor*. Ele cria 14 pessoas fictícias, com publicações, elogios, enquete, menções, feedbacks com respostas e respostas de humor. Essas pessoas não conseguem entrar no app.

Para apagar tudo, rode `supabase/seed/remove-demo-data.sql`. Ele remove só as pessoas com e-mail `@demo.uchoa.local` e tudo o que elas criaram.

## Créditos

As animações e os emojis das reações (`public/reactions/`) são do [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/), do Google, sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
