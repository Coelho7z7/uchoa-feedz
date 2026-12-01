# Uchôa Feedz

Rede de interação interna da Uchôa Construções: mural da empresa, reconhecimentos, comemorações e comunicados.

## Stack

- [Next.js](https://nextjs.org) (App Router, TypeScript)
- [Tailwind CSS](https://tailwindcss.com) e [shadcn/ui](https://ui.shadcn.com)
- [Supabase](https://supabase.com) (Postgres, autenticação e armazenamento)

## Como rodar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env.local` e preencha com a URL e a chave publicável do projeto Supabase (em *Project Settings → API Keys*).

   A `SUPABASE_SECRET_KEY` é opcional: só é necessária para o RH enviar convites pelo painel. Ela dá acesso total ao banco, então fica só no servidor (nunca com o prefixo `NEXT_PUBLIC_`) e nunca vai para o Git.

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Acesse [http://localhost:3000](http://localhost:3000).

Para rodar os testes, use `npm test`.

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

Todo push na `main` é publicado sozinho, depois que o CI passa. Antes de publicar o código, o workflow aplica no banco de produção as migrations de `supabase/migrations/` que ainda não rodaram. Em seguida, confere se `/login` responde. Se não responder, ele falha e avisa no GitHub.

Para isso, o repositório precisa, em *Settings → Secrets and variables → Actions*:

- **Secret** `CLOUDFLARE_API_TOKEN`: um token criado em *Cloudflare → My Profile → API Tokens* com o modelo **Edit Cloudflare Workers**.
- **Secret** `SUPABASE_DB_URL`: a connection string do banco, em *Supabase → Connect → Session pooler*, com a senha do banco no lugar de `[YOUR-PASSWORD]`. Use a do **Session pooler**: a conexão direta só funciona por IPv6, que o GitHub Actions não tem.
- **Variáveis** `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Uma migration já publicada não deve ser editada: ela não roda de novo. Para mudar o banco, crie um arquivo novo.

### Banco que já tinha as migrations rodadas na mão

O Supabase guarda quais migrations já rodaram. Num banco em que elas foram rodadas pelo *SQL Editor*, esse histórico está vazio, e o deploy tentaria rodar tudo de novo. Antes do primeiro deploy com migrations, confira se todas foram mesmo rodadas e marque-as como aplicadas, uma vez só:

```bash
npx supabase@3.4.0 migration repair --status applied $(ls supabase/migrations | cut -c1-14) --remote="<SUPABASE_DB_URL>"
npx supabase@3.4.0 migration list --remote="<SUPABASE_DB_URL>"
```

O `migration list` deve mostrar todas as migrations nas duas colunas, local e remota.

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

Para testar o app com movimento, rode `supabase/seed/demo-data.sql` no *SQL Editor*. Ele cria 14 pessoas fictícias, com publicações, elogios, enquete, menções, feedbacks com respostas e respostas de humor. Essas pessoas não conseguem entrar no app.

Para apagar tudo, rode `supabase/seed/remove-demo-data.sql`. Ele remove só as pessoas com e-mail `@demo.uchoa.local` e tudo o que elas criaram.

## Créditos

As animações e os emojis das reações (`public/reactions/`) são do [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/), do Google, sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
