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

3. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

4. Acesse [http://localhost:3000](http://localhost:3000).

## Configuração do Supabase

1. **Banco de dados:** rode os arquivos de `supabase/migrations/`, em ordem, no *SQL Editor* do projeto.
2. **Cadastro fechado:** em *Authentication → Sign In / Providers*, desative **Allow new users to sign up**. Só entra quem o RH convidar.
3. **URL do site:** em *Authentication → URL Configuration*, defina **Site URL** (em desenvolvimento, `http://localhost:3000`).
4. **E-mail de convite:** em *Authentication → Email Templates → Invite user*, troque o link do convite por:

   ```html
   <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=invite">Aceitar convite</a>
   ```

## Como convidar uma pessoa

Em *Authentication → Users*, clique em **Add user → Send invitation** e informe o e-mail. A pessoa recebe o convite, define o nome e a senha na tela de boas-vindas e já cai no Uchôa Feedz.

> O servidor de e-mail padrão do Supabase só envia para membros da equipe do projeto e tem limite de poucos e-mails por hora. Para convidar o pessoal do escritório, configure um SMTP próprio em *Project Settings → Authentication → SMTP Settings*. Enquanto isso, dá para usar **Add user → Create new user**, que cria a conta já com uma senha.

## Dados que o RH mantém

Em *Table Editor → profiles*, o RH preenche para cada pessoa:

- **job_title:** o cargo, exibido nas publicações e nos elogios.
- **birth_date:** a data de nascimento. Só o dia e o mês aparecem nas comemorações, nunca o ano.
- **hire_date:** a data de admissão, usada para os aniversários de empresa ("3 anos de Uchôa").
- **role:** `admin` para quem pode publicar comunicados, fixar publicações no topo e excluir qualquer publicação. O padrão é `member`.

Para tornar alguém admin pelo *SQL Editor*:

```sql
update public.profiles set role = 'admin' where email = 'pessoa@empresa.com.br';
```

## Créditos

As animações e os emojis das reações (`public/reactions/`) são do [Noto Animated Emoji](https://googlefonts.github.io/noto-emoji-animation/), do Google, sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
