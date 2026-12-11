<div align="center">

<img src="public/uchoa-logo.jpg" alt="Logo da Uchôa Construções" width="96" />

# Uchôa Feedz

**A rede interna da Uchôa Construções.**
Mural da empresa, elogios, comunicados, comemorações e feedbacks, num só lugar.

[![CI](https://github.com/Coelho7z7/uchoa-feedz/actions/workflows/ci.yml/badge.svg)](https://github.com/Coelho7z7/uchoa-feedz/actions/workflows/ci.yml)
[![Deploy](https://github.com/Coelho7z7/uchoa-feedz/actions/workflows/deploy.yml/badge.svg)](https://github.com/Coelho7z7/uchoa-feedz/actions/workflows/deploy.yml)
![Next.js](https://img.shields.io/badge/Next.js_16-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
[![Licença MIT](https://img.shields.io/badge/licença-MIT-blue)](LICENSE)

[Ver no ar](https://uchoa-feedz.matheushclope.workers.dev) · [Experimentar a demonstração](https://uchoa-feedz-demo.matheushclope.workers.dev) · [Funcionalidades](#funcionalidades) · [Como rodar](#como-rodar)

<br />

<img src="docs/screenshots/feed-desktop.webp" alt="Mural do Uchôa Feedz no computador, com um comunicado fixado, publicações e o setor destaque do mês" width="100%" />

</div>

## Sobre

O Uchôa Feedz é uma rede social interna feita para os colaboradores da Uchôa Construções. Cada pessoa reconhece o trabalho dos colegas, acompanha os comunicados da empresa e fica sabendo dos aniversários e do tempo de casa da equipe. O RH convida quem entra, acompanha o engajamento e envia comunicados com confirmação de leitura.

O cadastro é fechado: só entra quem recebe um convite do RH por e-mail. Para experimentar sem convite, há uma [demonstração](https://uchoa-feedz-demo.matheushclope.workers.dev) com pessoas fictícias, em que dá para entrar como colaboradora ou como RH com um clique.

## Funcionalidades

**Mural**
- Publicações com texto e fotos, enquetes e comunicados fixados no topo
- Reações animadas, comentários e menções com `@Nome`
- Busca no mural e edição das próprias publicações
- Atualização em tempo real: posts novos aparecem sem recarregar a página

**Elogios**
- Elogios a uma pessoa ou a um setor inteiro, ligados aos valores da empresa (trabalho em equipe, compromisso, qualidade, segurança, inovação e atitude)
- Ranking de quem mais recebeu elogios e conquistas no perfil

**Pessoas e setores**
- Diretório de colegas com perfil, foto, cargo e setor
- Página de cada setor com a equipe e os elogios recebidos

**Comemorações**
- Aniversários e tempo de casa, com calendário e confete no dia

**Feedbacks e humor**
- Feedbacks privados entre colegas, com respostas
- Check-in diário de humor, com a tendência da empresa ao longo das semanas

**Notificações**
- Avisos de menções, elogios, comentários, reações e feedbacks, em tempo real

**Painel do RH**
- Convites por e-mail, gestão da equipe e lembretes de comunicados não lidos
- Números de engajamento e o humor médio por setor

**Experiência**
- Feito primeiro para o celular, com barra de navegação inferior
- Tema claro e escuro

## Telas

<div align="center">
  <img src="docs/screenshots/feed-mobile.webp" alt="Mural no celular, com o check-in de humor e um comunicado fixado" width="240" />
  <img src="docs/screenshots/praise-mobile-dark.webp" alt="Elogios no celular, no tema escuro, para uma pessoa e para um setor" width="240" />
  <img src="docs/screenshots/profile-mobile.webp" alt="Perfil de um colega no celular, com tempo de casa, aniversário e elogios recebidos" width="240" />
  <br /><br />
  <img src="docs/screenshots/hr-panel-desktop.webp" alt="Painel do RH com pessoas ativas, elogios, publicações e interações por semana" width="100%" />
</div>

<sub>Telas com os dados fictícios do banco local.</sub>

## Privacidade e segurança

As regras de acesso ficam no banco, com Row Level Security do Postgres em todas as tabelas. Assim, quem tenta usar a API diretamente esbarra nas mesmas regras que a interface aplica.

- **Aniversários:** só o dia e o mês aparecem; o ano de nascimento (e a idade) fica privado.
- **Feedbacks privados:** só quem escreveu e quem recebeu conseguem ler, nem o RH.
- **Humor:** o RH vê apenas médias, e um grupo com menos de 3 pessoas não mostra resultado. A janela de tempo é fixa no servidor, para que ninguém isole a resposta de uma pessoa comparando períodos.
- **Nomes:** ninguém pode escolher um nome igual ao de um colega, nem usar letras parecidas de outros alfabetos ou caracteres invisíveis para se passar por outra pessoa.
- **Menções:** só é notificado quem foi de fato citado no texto.
- **Limite de frequência:** por minuto, cada pessoa pode criar até 5 publicações, 20 comentários, 60 reações, 30 votos, 5 feedbacks e 20 respostas. Acima disso, o banco recusa, mesmo que alguém use a API direto por um script.
- **Verificação em duas etapas do RH:** as funções do RH só funcionam numa sessão que também digitou o código de um app autenticador (Google Authenticator, Microsoft Authenticator...). A regra fica no banco, então uma senha do RH vazada sozinha não dá acesso aos dados da equipe. No primeiro acesso, o app leva o RH para conectar o autenticador.
- **Registro de ações do RH:** mudar papel, cargo ou setor, bloquear ou liberar acesso, convidar, fixar publicações, mandar lembretes e apagar o que um colega escreveu ficam registrados com quem fez e quando. O RH vê o registro em *Painel do RH → Registro*, e ninguém consegue editar nem apagar esse histórico pelo app.
- **Tentativas de login:** por minuto, até 30 tentativas de login, de "esqueci a senha" ou de código do autenticador por endereço de internet e 5 por e-mail. O limite fica no Worker da Cloudflare (`wrangler.jsonc`), porque o Supabase só enxerga o endereço do servidor.

Essas regras têm testes automatizados em SQL (pgTAP), em `supabase/tests/database/`.

## Stack

| Camada | Tecnologia |
| --- | --- |
| Front-end | [Next.js 16](https://nextjs.org) (App Router), React 19, TypeScript |
| Interface | [Tailwind CSS 4](https://tailwindcss.com), [shadcn/ui](https://ui.shadcn.com), Lucide, Lottie |
| Back-end | [Supabase](https://supabase.com): Postgres, autenticação, armazenamento e Realtime |
| Testes | [Vitest](https://vitest.dev) e pgTAP |
| Hospedagem | [Cloudflare Workers](https://workers.cloudflare.com), via [OpenNext](https://opennext.js.org/cloudflare) |
| CI/CD | GitHub Actions: lint, testes, checagem de tipos, build e deploy automático |

## Estrutura

```text
src/
├── app/          # Rotas do App Router (mural, elogios, pessoas, RH...) e server actions
├── components/   # Componentes da interface, separados por área (feed, mood, admin...)
└── lib/          # Regras de negócio, consultas ao Supabase e testes unitários
supabase/
├── migrations/   # Esquema do banco, regras de acesso e funções, em ordem
├── seed/         # Dados fictícios para testar localmente
└── tests/        # Testes das regras de segurança do banco
```

## Decisões e aprendizados

**Toda regra de acesso fica no banco.** A chave do Supabase que vai para o navegador é pública, então qualquer pessoa pode chamar a API sem passar pela interface. Esconder um botão não protege nada: quem pode ler, gravar e apagar cada coisa é decidido por políticas de RLS, testadas com pgTAP. A verificação em duas etapas do RH segue a mesma ideia: quem exige o código é o banco (`aal2`), não só a tela.

**Uma média também pode expor alguém.** A primeira versão do humor por setor escondia grupos com menos de 3 pessoas, mas deixava o RH escolher o período. Comparando 30 dias com 29, dava para isolar as respostas de um único dia; subtraindo os setores visíveis do total da empresa, dava para descobrir um grupo pequeno. Hoje a janela é fixa no servidor, e o total só aparece quando a conta não revela ninguém.

**Contar não basta para limitar.** O limite de ações por minuto contava o que já estava salvo, e pedidos enviados no mesmo instante passavam todos antes de qualquer um ser gravado. Agora as gravações de uma mesma pessoa numa tabela esperam umas pelas outras. Já o limite de tentativas de login precisou ir para o Worker da Cloudflare, porque o Supabase só enxerga o endereço do servidor, não o de quem tenta entrar.

**O tamanho do Worker decide as dependências.** O plano gratuito do Cloudflare Workers aceita até 3 MB, e o app já ocupa boa parte disso. Por isso, nenhuma dependência nova roda no servidor. Se um dia for preciso, a decisão já está tomada: passar para o plano pago, em vez de dividir o app em vários Workers.

**Um deploy pode ficar pela metade.** As migrations rodam antes do código novo e nada as desfaz. Então toda mudança no banco precisa funcionar também com o código que já está no ar: primeiro se adiciona, e só num deploy seguinte se remove (veja *Migrations que o código anterior aceita*, em *Deploy*).

**Nada na máquina aponta para a produção.** No começo, o `.env.local` tinha os endereços de produção, e qualquer build, script ou comando rodado localmente podia mexer em dados reais. Hoje o desenvolvimento usa só o Supabase local, em Docker, e os valores de produção ficam apenas no GitHub, onde o deploy roda.

**Backup só vale se restaura.** O backup noturno rodava sem erro, mas um teste de restauração falhou inteiro por causa de duas tabelas internas do Storage. Desde então, testar a restauração faz parte da rotina (veja *Backup*).

## Como rodar

Em desenvolvimento, o app usa um Supabase local, em Docker, e nunca o banco de produção.

1. Instale as dependências e abra o [Docker Desktop](https://www.docker.com/products/docker-desktop/):

   ```bash
   npm install
   ```

2. Suba o Supabase local. Na primeira vez ele baixa as imagens, o que leva alguns minutos. Ele aplica as migrations de `supabase/migrations/` e cria 14 pessoas fictícias com publicações, elogios e feedbacks:

   ```bash
   npx supabase start
   ```

3. Crie o `.env.local` com os endereços locais:

   ```bash
   cp .env.example .env.local
   ```

   Essas são as chaves padrão de todo Supabase local (`npx supabase status` mostra as mesmas). Elas não servem para nada fora da sua máquina.

4. Inicie o servidor de desenvolvimento e acesse [http://localhost:3000](http://localhost:3000):

   ```bash
   npm run dev
   ```

5. Entre com `rh@demo.uchoa.local` e a senha `uchoa-local`, uma conta de RH que só existe no banco local. Para o código pedido em seguida, adicione a chave `JBSWY3DPEHPK3PXP` num app autenticador.

No dia a dia:

- `npx supabase db reset` recria o banco local do zero, com as migrations e os dados de exemplo. Use depois de criar uma migration.
- Os e-mails de convite e de nova senha não saem da máquina: aparecem no Mailpit, em [http://127.0.0.1:54324](http://127.0.0.1:54324).
- O Supabase Studio local fica em [http://127.0.0.1:54323](http://127.0.0.1:54323).
- `npx supabase stop` desliga tudo e mantém os dados.
- O Supabase CLI também lê o `.env.local`, então cada linha dele precisa estar no formato `NOME=valor`.

Nenhum arquivo na máquina aponta para a produção: `npm run dev`, `npm run build`, `npm start` e o Supabase CLI usam sempre o banco local. Os valores de produção ficam só nas configurações do repositório no GitHub (veja *Deploy*), e por isso um comando rodado no lugar errado não mexe em dados reais.

Para ter os dados de exemplo em outro projeto Supabase, rode `supabase/seed/demo-data.sql` no *SQL Editor*. Para tirar tudo depois, rode `supabase/seed/remove-demo-data.sql`.

### Testes

```bash
npm test
```

Os testes em `supabase/tests/database/` conferem as regras de segurança do banco: quem pode ver, publicar, editar e apagar cada coisa. Eles precisam do Docker e rodam no Supabase local:

```bash
npx supabase start
npx supabase test db
```

Cada arquivo roda numa transação desfeita no final, então os dados do banco local não mudam.

Os testes de integração (`*.integration.test.ts`) chamam as server actions de verdade contra o Supabase local, como pessoas recém-criadas, e conferem a mensagem que cada uma recebe quando o banco recusa algo. As pessoas de teste são apagadas no final, junto com tudo o que criaram:

```bash
npx supabase start
npm run test:integration
```

Depois de criar uma migration, rode `npm run db:types` e faça commit de `src/lib/supabase/database.types.ts`. É esse arquivo que faz o TypeScript reclamar quando o código usa uma tabela ou coluna que não existe. O CI falha se ele estiver desatualizado.

Os testes de ponta a ponta, em `e2e/`, abrem o app num navegador de verdade e fazem o que uma pessoa faria: entrar, publicar, comentar, reagir, excluir e mandar feedback. Eles também usam o Supabase local, entram com a conta de RH local e sobem um build de produção na porta 3100:

```bash
npx supabase start
npx playwright install chromium   # só na primeira vez
npm run test:e2e
```

<details>
<summary><strong>Configuração do Supabase</strong></summary>

1. **Banco de dados:** aplique as migrations com `npx supabase db push --remote="<connection string do Session pooler>"`. No projeto de produção, o deploy faz isso sozinho a cada publicação (veja *Deploy*).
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

6. **Verificação em duas etapas:** em *Authentication → Multi-Factor*, confira que **TOTP (App Authenticator)** está ligado (já vem ligado). Se alguém do RH perder o celular, apague o autenticador dela no *SQL Editor* e, no próximo acesso, o app pede para conectar um novo:

   ```sql
   delete from auth.mfa_factors where user_id = (select id from auth.users where email = '<e-mail da pessoa>');
   ```

</details>

<details>
<summary><strong>Deploy</strong></summary>

O Uchôa Feedz roda no Cloudflare Workers, em [uchoa-feedz.matheushclope.workers.dev](https://uchoa-feedz.matheushclope.workers.dev).

Todo push na `main` é publicado sozinho, depois que o CI passa. Antes de publicar o código, o workflow aplica no banco de produção as migrations de `supabase/migrations/` que ainda não rodaram. Em seguida, confere se `/login` responde. Se não responder, ele falha e avisa no GitHub. Se der certo, cria um release no GitHub com a data (por exemplo, `v2026.12.10-1830`) e a lista dos PRs que entraram, para ficar claro o que está em produção.

Para isso, o repositório precisa, em *Settings → Secrets and variables → Actions*:

- **Secret** `CLOUDFLARE_API_TOKEN`: um token criado em *Cloudflare → My Profile → API Tokens* com o modelo **Edit Cloudflare Workers**.
- **Secret** `SUPABASE_DB_URL`: a connection string do banco, em *Supabase → Connect → Session pooler*, com a senha do banco no lugar de `[YOUR-PASSWORD]`. Use a do **Session pooler**: a conexão direta só funciona por IPv6, que o GitHub Actions não tem. Se a senha tiver caracteres como `@`, `#` ou `/`, codifique-os na URL (`@` vira `%40`, `#` vira `%23`, `/` vira `%2F`).
- **Variáveis** `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.

Uma migration já publicada não deve ser editada: ela não roda de novo. Para mudar o banco, crie um arquivo novo.

### Migrations que o código anterior aceita

As migrations rodam antes do código novo ser publicado, e nada as desfaz. Se a publicação falhar depois delas, ou se você rodar `npx wrangler rollback`, o código anterior passa a rodar com o banco novo. Por isso, toda migration precisa funcionar também com o código que está em produção:

- **Adicionar** tabela, coluna ou função pode ser feito junto com o código que usa. Uma coluna nova obrigatória precisa de um valor padrão, senão os `insert` do código anterior falham.
- **Remover** tabela, coluna ou função só num deploy seguinte, depois que nenhum código publicado usa mais.
- **Renomear** é adicionar o nome novo, passar o código para ele e remover o antigo num deploy seguinte.
- **Mudar os parâmetros de uma função** é criar a função nova e remover a antiga num deploy seguinte. Acrescentar colunas ao retorno não quebra nada.
- **Apertar uma regra** (um `check`, uma política de acesso) quebra o código anterior se ele ainda grava o que a regra passa a recusar. Publique antes o código que já respeita a regra.

### Banco que já tinha as migrations rodadas na mão

O Supabase guarda quais migrations já rodaram. Num banco em que elas foram rodadas pelo *SQL Editor*, esse histórico está vazio, e o deploy tentaria rodar tudo de novo. Antes do primeiro deploy com migrations, marque-as como aplicadas, uma vez só.

Uma migration marcada aqui nunca mais roda, mesmo que tenha ficado de fora. Por isso:

- antes, confira no banco que cada migration foi rodada, procurando uma tabela, coluna ou função que só ela cria;
- rode a partir da `main` atualizada, para não marcar uma migration de outra branch que ainda não foi publicada.

No Git Bash:

```bash
npx supabase migration repair --status applied $(ls supabase/migrations | cut -c1-14) --remote="<SUPABASE_DB_URL>"
```

No PowerShell:

```powershell
npx supabase migration repair --status applied (Get-ChildItem supabase/migrations -Name | ForEach-Object { $_.Substring(0, 14) }) --remote="<SUPABASE_DB_URL>"
```

Depois, `npx supabase migration list --remote="<SUPABASE_DB_URL>"` deve mostrar todas as migrations nas duas colunas, local e remota.

Para publicar na mão, rode o workflow em *Actions → Deploy → Run workflow*, na `main`. Não rode `npm run deploy` na sua máquina: o build levaria para produção os endereços do Supabase local e pularia o CI e as migrations. Para voltar à versão anterior, rode `npx wrangler rollback`.

O Worker publicado tem cerca de 2,6 MB, perto do limite de 3 MB do plano gratuito do Cloudflare Workers. Por isso, não adicione dependências que rodem no servidor. Se uma funcionalidade realmente precisar de uma, o caminho é passar para o plano pago (limite de 10 MB), não dividir o Worker.

Em produção:

- A `SUPABASE_SECRET_KEY` fica como secret do Worker: `npx wrangler secret put SUPABASE_SECRET_KEY`.
- No Supabase, o **Site URL** precisa ser a URL de produção, senão os links dos convites apontam para o lugar errado.

</details>

<details>
<summary><strong>Demonstração</strong></summary>

A demonstração, em [uchoa-feedz-demo.matheushclope.workers.dev](https://uchoa-feedz-demo.matheushclope.workers.dev), é o mesmo código da produção num segundo Worker (`env.demo` no `wrangler.jsonc`), com um projeto do Supabase só dela. Ela nunca toca nos dados reais.

- **Entrar:** a tela de login mostra os botões **Entrar como colaboradora** (Ana Paula) e **Entrar como RH** (Camila). As duas contas ficam em `supabase/seed/demo-site-accounts.sql`, com senha e chave do autenticador públicas. O botão do RH digita o código do autenticador sozinho, então o visitante usa o painel do RH sem configurar nada. Esses botões só existem no build com `NEXT_PUBLIC_DEMO_SITE=true`. Na produção, as contas não existem e o RH continua precisando do autenticador.
- **Reset:** a cada hora, o workflow **Demo reset** apaga as pessoas `@demo.uchoa.local` (e, com elas, tudo o que os visitantes criaram) e roda os seeds de novo ([.github/scripts/reset-demo.sh](.github/scripts/reset-demo.sh)). Quem estiver usando a demo nesse momento é desconectado. As fotos enviadas continuam no Storage, porque o SQL não consegue apagá-las, mas o limite diário de envios mantém poucas.
- **Deploy:** a cada deploy da produção, o job `demo` aplica as migrations no banco da demo, refaz os dados e publica o Worker da demo. Enquanto a demo não estiver configurada, esse job é pulado.
- **Convites e e-mails:** a demo não tem a chave secreta do Supabase, então o convite do RH mostra que não está configurado.

Para configurar, uma vez só:

1. Crie um segundo projeto no Supabase. Em *Authentication → Sign In / Providers*, desative **Allow new users to sign up**. Em *Authentication → URL Configuration*, use `https://uchoa-feedz-demo.matheushclope.workers.dev` como **Site URL**.
2. No GitHub, em *Settings → Secrets and variables → Actions*, crie:
   - o **secret** `DEMO_SUPABASE_DB_URL`, com a connection string do **Session pooler** desse projeto (igual a `SUPABASE_DB_URL`, só que da demo);
   - as **variáveis** `DEMO_SUPABASE_URL` e `DEMO_SUPABASE_PUBLISHABLE_KEY`, com a URL e a chave pública desse projeto.
3. Rode *Actions → Deploy → Run workflow* na `main`. A demo é publicada e preenchida na hora.

O Supabase pausa projetos gratuitos depois de uma semana sem uso. O reset de hora em hora acessa o banco da demo, o que deve mantê-la ativa. Se ela for pausada mesmo assim, o deploy da demo falha e avisa, e é só reativar o projeto no painel do Supabase.

</details>

<details>
<summary><strong>Monitoramento</strong></summary>

A cada 15 minutos, o workflow **Uptime** confere se a produção responde: se `/login` abre, se `/` manda para o login e se o projeto do Supabase está no ar. O plano gratuito do Supabase pausa o projeto depois de uma semana sem uso. O deploy faz a mesma conferência ([.github/scripts/check-production.sh](.github/scripts/check-production.sh)).

Quando a conferência falha, o GitHub manda e-mail para quem alterou o agendamento do workflow por último. Para receber esse e-mail, deixe ligado *Settings → Notifications → Actions → Only notify for failed workflows* no seu perfil do GitHub.

- O GitHub pode atrasar execuções agendadas em horários de pico, então o aviso pode chegar alguns minutos depois da queda.
- Em repositório público, o GitHub desliga os agendamentos depois de 60 dias sem commits. Se isso acontecer, religue em *Actions → Uptime → Enable workflow*.

Os erros do servidor ficam em *Cloudflare → Workers & Pages → uchoa-feedz → Logs* (`observability` no `wrangler.jsonc`).

O Uptime só percebe quando o site cai. Para saber quando uma ação começa a falhar com o site no ar, o Worker usa o **Issues** da Cloudflare (`observability.issues` no `wrangler.jsonc`). Ele junta numa mesma *issue* os erros parecidos: todo `console.error` do servidor, exceções e respostas 5xx. Para receber um e-mail quando aparecer uma *issue* nova:

1. Abra *Cloudflare → Workers & Pages → uchoa-feedz → Issues → Automations → Add automation*.
2. Escolha **Occurrence threshold** com valor `1`, para ser avisado no primeiro erro.
3. Crie um destino de e-mail e ative a automação.

Para ser avisado também quando um erro já resolvido volta, crie uma segunda automação com **Recurrence after inactivity**. O Issues não vê erros que acontecem só no navegador.

</details>

<details>
<summary><strong>Backup</strong></summary>

Todo dia às 3h (horário de Brasília), o workflow **Backup** copia o banco de produção e guarda o arquivo criptografado por 30 dias em *Actions → Backup → Artifacts*. Para fazer uma cópia na hora, rode o workflow em *Actions → Backup → Run workflow*.

Ele usa dois secrets em *Settings → Secrets and variables → Actions*:

- `SUPABASE_DB_URL`: a mesma connection string do deploy (*Supabase → Connect → Session pooler*).
- `BACKUP_PASSPHRASE`: uma senha longa só para os backups. Guarde-a fora do GitHub, num cofre de senhas. Sem ela, os backups não abrem.

O backup tem o banco inteiro, com as contas, mas não as fotos dos posts e dos perfis, que ficam no *Storage* do Supabase.

Para restaurar num projeto Supabase novo, com o `gpg` e o `psql` instalados:

```bash
gpg --decrypt uchoa-feedz-AAAA-MM-DD.tar.gz.gpg | tar -xz
psql --single-transaction --variable ON_ERROR_STOP=1 \
  --file roles.sql --file schema.sql \
  --command 'SET session_replication_role = replica' --file data.sql \
  --dbname "<connection string do projeto novo>"
```

Os backups feitos até 10/12/2026 trazem as tabelas `storage.buckets_vectors` e `storage.vector_indexes`, que um projeto novo não deixa gravar, e por isso a restauração inteira falha. Antes de restaurar um deles, tire essas tabelas do `data.sql`:

```bash
awk '/^COPY "storage"\."(buckets_vectors|vector_indexes)"/{skip=1} !skip{print} skip && /^\\\.$/{skip=0}' data.sql > data-fixed.sql
mv data-fixed.sql data.sql
```

### Testar a restauração

Um backup só vale se restaura. Teste de vez em quando, num Supabase local vazio, separado do de desenvolvimento:

1. Baixe um backup em *Actions → Backup → Artifacts* e abra-o com o `gpg`, como acima.
2. Pare o Supabase de desenvolvimento com `npx supabase stop`, que mantém os dados dele.
3. Copie a pasta `supabase/` para uma pasta fora do repositório. Na cópia, apague os arquivos de `migrations/`, troque o `project_id` de `config.jsonc` por `uchoa-feedz-restore` e deixe `"sql_paths": []`. Suba com `npx supabase start --workdir <pasta>`.
4. Restaure com o comando acima, usando `postgresql://postgres:postgres@127.0.0.1:54322/postgres` como connection string.
5. Rode a consulta abaixo no banco restaurado e no *SQL Editor* de produção. Os números devem ser iguais, descontado o que mudou em produção depois do backup. Depois, rode `npm run dev` e entre com a sua conta de produção: o mural deve aparecer como estava.

   ```sql
   select
     (select count(*) from auth.users) as accounts,
     (select count(*) from public.posts) as posts,
     (select count(*) from public.feedbacks) as feedbacks,
     (select count(*) from public.mood_checkins) as mood_checkins;
   ```

6. Apague tudo, porque o backup tem feedbacks privados: `npx supabase stop --no-backup --workdir <pasta>`, e delete os arquivos `.sql` e o `.gpg`. Depois, volte a subir o Supabase de desenvolvimento com `npx supabase start`.

</details>

## Licença

O código está sob a [licença MIT](LICENSE). O nome, a logo e as imagens da Uchôa Construções não fazem parte da licença.

## Autor

Feito por **Matheus Henrique Coelho Lopes**, do TI da Uchôa Construções.

[![GitHub](https://img.shields.io/badge/GitHub-Coelho7z7-181717?logo=github)](https://github.com/Coelho7z7)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Matheus_Henrique-0A66C2?logo=linkedin)](https://www.linkedin.com/in/matheus-henrique-390458440/)
