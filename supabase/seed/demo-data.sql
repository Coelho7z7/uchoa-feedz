-- Fictional people and activity to try the app locally. Run it in the Supabase SQL Editor.
-- Every demo person uses an @demo.uchoa.local e-mail, so remove-demo-data.sql can delete them all at once.
-- Demo people can't sign in; they only exist to fill the Mural, the rankings and the HR panel.
-- To run it again, run remove-demo-data.sql first.
-- It runs as one transaction because the poll checks its options only at commit.

begin;

create temporary table demo_people (
  id uuid primary key,
  full_name text,
  job_title text,
  department text,
  birth_date date,
  hire_date date
);

insert into demo_people values
  ('de000000-0000-4000-8000-000000000001', 'Ana Paula Ribeiro', 'Engenheira civil', 'engineering', '1990-11-28', '2019-03-11'),
  ('de000000-0000-4000-8000-000000000002', 'Carlos Henrique Lima', 'Engenheiro de obras', 'engineering', '1985-12-03', '2014-12-01'),
  ('de000000-0000-4000-8000-000000000003', 'Gustavo Teixeira', 'Estagiário de engenharia', 'engineering', '2002-09-21', '2026-09-01'),
  ('de000000-0000-4000-8000-000000000004', 'Fernanda Oliveira', 'Arquiteta', 'projects', '1993-05-14', '2021-07-05'),
  ('de000000-0000-4000-8000-000000000005', 'Rafael Martins', 'Orçamentista', 'budgeting', '1988-11-27', '2017-02-20'),
  ('de000000-0000-4000-8000-000000000006', 'Juliana Castro', 'Analista de planejamento', 'planning', '1995-08-09', '2023-01-16'),
  ('de000000-0000-4000-8000-000000000007', 'Marcos Vinícius Souza', 'Comprador', 'procurement', '1987-02-22', '2016-11-29'),
  ('de000000-0000-4000-8000-000000000008', 'Beatriz Almeida', 'Compradora', 'procurement', '1996-12-10', '2024-04-01'),
  ('de000000-0000-4000-8000-000000000009', 'Renata Duarte', 'Assistente de suprimentos', 'procurement', '1998-01-15', '2022-03-14'),
  ('de000000-0000-4000-8000-000000000010', 'Paulo Roberto Nunes', 'Analista financeiro', 'finance', '1982-06-30', '2010-09-13'),
  ('de000000-0000-4000-8000-000000000011', 'Camila Fernandes', 'Analista de RH', 'human_resources', '1991-12-01', '2020-10-19'),
  ('de000000-0000-4000-8000-000000000012', 'Thiago Barbosa', 'Corretor de imóveis', 'sales', '1994-04-18', '2026-10-01'),
  ('de000000-0000-4000-8000-000000000013', 'Larissa Monteiro', 'Técnica de segurança do trabalho', 'quality_safety', '1992-12-05', '2018-05-07'),
  ('de000000-0000-4000-8000-000000000014', 'Eduardo Pires', 'Diretor de obras', 'board', '1975-03-03', '2008-01-07');

-- The empty token columns keep the Supabase dashboard able to list these users.
insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  confirmation_token, recovery_token, email_change_token_new, email_change,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
)
select
  '00000000-0000-0000-0000-000000000000',
  id,
  'authenticated',
  'authenticated',
  lower(split_part(full_name, ' ', 1)) || '.' || substr(id::text, 34) || '@demo.uchoa.local',
  '',
  now(),
  '', '', '', '',
  '{"provider": "email", "providers": ["email"]}',
  jsonb_build_object('full_name', full_name),
  now(),
  now()
from demo_people;

update public.profiles
set
  job_title = demo_people.job_title,
  department = demo_people.department,
  birth_date = demo_people.birth_date,
  hire_date = demo_people.hire_date
from demo_people
where profiles.id = demo_people.id;

-- Posts, spread over the last weeks.
insert into public.posts (id, author_id, kind, body, praised_user_id, praised_department, praise_value, is_pinned, created_at)
values
  ('de00aaaa-0000-4000-8000-000000000001', 'de000000-0000-4000-8000-000000000011', 'announcement',
    'Nossa confraternização de fim de ano vai ser no dia 19/12, a partir das 18h. Logo mais abrimos uma enquete para escolher o lugar!',
    null, null, null, true, now() - interval '6 days'),
  ('de00aaaa-0000-4000-8000-000000000002', 'de000000-0000-4000-8000-000000000002', 'post',
    'Concretagem da laje do 8º andar do Residencial Aldeota concluída hoje, dentro do prazo. Obrigado a todo o time da obra!',
    null, null, null, false, now() - interval '2 hours'),
  ('de00aaaa-0000-4000-8000-000000000003', 'de000000-0000-4000-8000-000000000013', 'post',
    'Lembrete: a partir de segunda, o uso de cinto paraquedista é obrigatório em qualquer serviço acima de 2 metros. Dúvidas, é só me chamar.',
    null, null, null, false, now() - interval '1 day 3 hours'),
  ('de00aaaa-0000-4000-8000-000000000004', 'de000000-0000-4000-8000-000000000004', 'post',
    'Saiu a aprovação do projeto do Edifício Meireles na prefeitura! Foram 4 meses de ajustes, valeu a paciência de todo mundo.',
    null, null, null, false, now() - interval '3 days 5 hours'),
  ('de00aaaa-0000-4000-8000-000000000005', 'de000000-0000-4000-8000-000000000012', 'post',
    'Primeiro mês de Uchôa completo! Obrigado pela recepção, pessoal.',
    null, null, null, false, now() - interval '9 days'),
  ('de00aaaa-0000-4000-8000-000000000006', 'de000000-0000-4000-8000-000000000001', 'praise',
    'O Carlos reorganizou o cronograma da obra em dois dias e evitou um atraso de três semanas. Liderança de verdade.',
    'de000000-0000-4000-8000-000000000002', null, 'attitude', false, now() - interval '5 hours'),
  ('de00aaaa-0000-4000-8000-000000000007', 'de000000-0000-4000-8000-000000000014', 'praise',
    'Suprimentos fechou a compra do aço antes do reajuste e economizou quase 8% no orçamento da obra. Time afiado!',
    null, 'procurement', 'commitment', false, now() - interval '1 day'),
  ('de00aaaa-0000-4000-8000-000000000008', 'de000000-0000-4000-8000-000000000006', 'praise',
    'A Fernanda refez as plantas em tempo recorde para a reunião com o cliente. Ficou impecável.',
    'de000000-0000-4000-8000-000000000004', null, 'quality', false, now() - interval '2 days'),
  ('de00aaaa-0000-4000-8000-000000000009', 'de000000-0000-4000-8000-000000000002', 'praise',
    'A Larissa parou um serviço em altura sem a linha de vida instalada. Ninguém se machuca na nossa obra.',
    'de000000-0000-4000-8000-000000000013', null, 'safety', false, now() - interval '4 days'),
  ('de00aaaa-0000-4000-8000-000000000010', 'de000000-0000-4000-8000-000000000010', 'praise',
    'Engenharia entregou todas as medições do mês antes do prazo. Facilitou demais o fechamento do financeiro.',
    null, 'engineering', 'teamwork', false, now() - interval '5 days'),
  ('de00aaaa-0000-4000-8000-000000000011', 'de000000-0000-4000-8000-000000000008', 'praise',
    'O Marcos me ensinou o processo de cotação inteiro com toda a paciência do mundo.',
    'de000000-0000-4000-8000-000000000007', null, 'teamwork', false, now() - interval '7 days'),
  ('de00aaaa-0000-4000-8000-000000000012', 'de000000-0000-4000-8000-000000000005', 'praise',
    'A Juliana montou um painel de acompanhamento das obras que virou referência para a diretoria.',
    'de000000-0000-4000-8000-000000000006', null, 'innovation', false, now() - interval '8 days'),
  ('de00aaaa-0000-4000-8000-000000000013', 'de000000-0000-4000-8000-000000000009', 'praise',
    'A Beatriz resolveu sozinha a entrega atrasada do porcelanato, ligando fornecedor por fornecedor.',
    'de000000-0000-4000-8000-000000000008', null, 'attitude', false, now() - interval '10 days'),
  ('de00aaaa-0000-4000-8000-000000000014', 'de000000-0000-4000-8000-000000000003', 'praise',
    'A Ana revisou meu primeiro relatório linha por linha e me explicou cada ajuste. Aprendi muito.',
    'de000000-0000-4000-8000-000000000001', null, 'teamwork', false, now() - interval '12 days');

-- A poll about the year-end party.
insert into public.posts (id, author_id, kind, body, created_at)
values (
  'de00aaaa-0000-4000-8000-000000000015', 'de000000-0000-4000-8000-000000000011', 'poll',
  'Onde vai ser a confraternização de fim de ano?', now() - interval '5 days 20 hours'
);

insert into public.poll_options (id, post_id, position, label)
values
  ('de00bbbb-0000-4000-8000-000000000001', 'de00aaaa-0000-4000-8000-000000000015', 1, 'Churrasco na sede'),
  ('de00bbbb-0000-4000-8000-000000000002', 'de00aaaa-0000-4000-8000-000000000015', 2, 'Restaurante na Beira-Mar'),
  ('de00bbbb-0000-4000-8000-000000000003', 'de00aaaa-0000-4000-8000-000000000015', 3, 'Barraca de praia');

insert into public.poll_votes (post_id, option_id, user_id)
select
  'de00aaaa-0000-4000-8000-000000000015',
  ('de00bbbb-0000-4000-8000-00000000000' || (1 + abs(hashtext(id::text)) % 3))::uuid,
  id
from demo_people
where id <> 'de000000-0000-4000-8000-000000000011';

-- Comments.
insert into public.comments (post_id, author_id, body, created_at)
values
  ('de00aaaa-0000-4000-8000-000000000002', 'de000000-0000-4000-8000-000000000014', 'Parabéns, time! Isso é Padrão Uchôa.', now() - interval '1 hour'),
  ('de00aaaa-0000-4000-8000-000000000002', 'de000000-0000-4000-8000-000000000001', 'Foi suado, mas saiu!', now() - interval '50 minutes'),
  ('de00aaaa-0000-4000-8000-000000000004', 'de000000-0000-4000-8000-000000000014', 'Excelente notícia, Fernanda. Bora começar!', now() - interval '3 days'),
  ('de00aaaa-0000-4000-8000-000000000005', 'de000000-0000-4000-8000-000000000011', 'Seja muito bem-vindo, Thiago!', now() - interval '9 days'),
  ('de00aaaa-0000-4000-8000-000000000007', 'de000000-0000-4000-8000-000000000007', 'Valeu, Eduardo! Trabalho do time todo.', now() - interval '20 hours'),
  ('de00aaaa-0000-4000-8000-000000000003', 'de000000-0000-4000-8000-000000000002', 'Já repassei para as equipes das duas obras.', now() - interval '1 day');

-- Mentions keep "@Full Name" in the text and who it points to in mentioned_user_ids.
insert into public.posts (id, author_id, kind, body, mentioned_user_ids, created_at)
values (
  'de00aaaa-0000-4000-8000-000000000016', 'de000000-0000-4000-8000-000000000013', 'post',
  'Treinamento de NR-35 na quinta, às 8h, na sede. @Carlos Henrique Lima e @Rafael Martins, contem com as equipes de vocês.',
  '{de000000-0000-4000-8000-000000000002,de000000-0000-4000-8000-000000000005}', now() - interval '6 hours'
);

insert into public.comments (post_id, author_id, body, mentioned_user_ids, created_at)
values (
  'de00aaaa-0000-4000-8000-000000000004', 'de000000-0000-4000-8000-000000000006',
  '@Fernanda Oliveira, me manda o cronograma da aprovação que eu já atualizo o planejamento.',
  '{de000000-0000-4000-8000-000000000004}', now() - interval '3 days 2 hours'
);

-- Reactions: each demo person reacts to about a third of the posts.
insert into public.post_reactions (post_id, user_id, kind, created_at)
select
  posts.id,
  demo_people.id,
  (array['like', 'clap', 'love', 'celebrate'])[1 + abs(hashtext(posts.id::text || demo_people.id::text || 'kind')) % 4],
  posts.created_at + interval '30 minutes'
from public.posts
cross join demo_people
where posts.id::text like 'de00aaaa-%'
  and posts.author_id <> demo_people.id
  and abs(hashtext(posts.id::text || demo_people.id::text)) % 3 = 0;

-- Activity aimed at the real people, so their notifications, feedback and profiles have something in them.
insert into public.posts (author_id, kind, body, praised_user_id, praise_value, created_at)
select
  'de000000-0000-4000-8000-000000000014',
  'praise',
  'Obrigado por tocar o Uchôa Feedz. Ficou com a cara da empresa e já está aproximando os times.',
  profiles.id,
  'innovation',
  now() - interval '30 minutes'
from public.profiles
where profiles.email not like '%@demo.uchoa.local';

insert into public.feedbacks (author_id, recipient_id, kind, body, created_at)
select
  'de000000-0000-4000-8000-000000000004'::uuid,
  profiles.id,
  'recognition',
  'Gostei muito de como você conduziu a reunião de alinhamento: objetivo, ouviu todo mundo e saímos com os próximos passos claros.',
  now() - interval '1 day'
from public.profiles
where profiles.email not like '%@demo.uchoa.local'
union all
select
  'de000000-0000-4000-8000-000000000002'::uuid,
  profiles.id,
  'suggestion',
  'Quando mudar alguma prioridade, avisa a obra também pelo grupo? Às vezes a informação chega só no dia seguinte.',
  now() - interval '3 days'
from public.profiles
where profiles.email not like '%@demo.uchoa.local';

insert into public.feedback_replies (feedback_id, author_id, body, created_at)
select
  feedbacks.id,
  feedbacks.author_id,
  'Só para dar um exemplo: a troca de prioridade da laje desta semana chegou na obra no fim da tarde.',
  now() - interval '2 days 20 hours'
from public.feedbacks
where feedbacks.author_id = 'de000000-0000-4000-8000-000000000002' and feedbacks.kind = 'suggestion';

insert into public.posts (author_id, kind, body, mentioned_user_ids, created_at)
select
  'de000000-0000-4000-8000-000000000011',
  'post',
  'Quem quiser entender como o Uchôa Feedz foi configurado, fala com @' || profiles.full_name || '. Foi quem tocou o projeto!',
  array[profiles.id],
  now() - interval '20 minutes'
from public.profiles
where profiles.email not like '%@demo.uchoa.local';

-- Mood answers for the last weeks, on weekdays, with a few days skipped.
insert into public.mood_checkins (user_id, checkin_date, mood)
select
  demo_people.id,
  checkin_day::date,
  2 + abs(hashtext(demo_people.id::text || checkin_day::text)) % 4
from demo_people
cross join generate_series(
  (now() at time zone 'America/Sao_Paulo')::date - 20,
  (now() at time zone 'America/Sao_Paulo')::date,
  interval '1 day'
) as checkin_day
where extract(isodow from checkin_day) < 6
  and abs(hashtext(demo_people.id::text || checkin_day::text || 'skip')) % 5 <> 0;

drop table demo_people;

commit;
