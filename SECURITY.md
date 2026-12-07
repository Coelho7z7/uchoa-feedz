# Segurança

## Como relatar uma falha

Se você encontrou uma falha de segurança no Uchôa Feedz, **não abra uma issue pública**. Relate de forma privada em [Security → Report a vulnerability](https://github.com/Coelho7z7/uchoa-feedz/security/advisories/new).

Descreva o que você encontrou, os passos para reproduzir e o impacto que imagina.

Não teste a falha em contas de outras pessoas nem tente acessar dados que não são seus.

## Como o projeto se protege

- As regras de acesso ficam no banco, com Row Level Security em todas as tabelas, e têm testes automatizados (`supabase/tests/database/`) que rodam em todo pull request.
- A `main` e a `dev` só recebem mudanças por pull request, com o CI passando.
- O Dependabot avisa e abre pull requests quando uma dependência tem uma falha conhecida.
- O GitHub bloqueia pushes que contenham chaves ou senhas e analisa o código com o CodeQL.
