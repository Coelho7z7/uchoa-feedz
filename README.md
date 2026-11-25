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
