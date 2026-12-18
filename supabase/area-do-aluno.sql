-- =====================================================================
-- ÁREA DO ALUNO · felipepersonal.com/aluno
-- Rode este arquivo inteiro em: Supabase > SQL Editor > New query > Run
-- Depois troque SEU_EMAIL_AQUI pelo e-mail que você vai usar no painel
-- (última linha deste arquivo) e rode só aquela linha.
-- =====================================================================

-- Quem pode usar o painel do personal (/aluno/admin.html)
create table if not exists public.admins (
  email text primary key
);
alter table public.admins enable row level security;
-- ninguém lê/escreve essa tabela pelo app; só a função abaixo consulta

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.is_admin() to authenticated;

-- Alunos (1 linha por conta criada em /aluno)
create table if not exists public.alunos (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null default '',
  email text not null default '',
  whatsapp text,
  ativo boolean not null default false,      -- você libera depois do pagamento
  criado_em timestamptz not null default now()
);
alter table public.alunos enable row level security;

drop policy if exists "aluno ve o proprio cadastro" on public.alunos;
create policy "aluno ve o proprio cadastro" on public.alunos
  for select using (id = auth.uid() or public.is_admin());

drop policy if exists "aluno edita o proprio cadastro" on public.alunos;
create policy "aluno edita o proprio cadastro" on public.alunos
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

drop policy if exists "admin apaga aluno" on public.alunos;
create policy "admin apaga aluno" on public.alunos
  for delete using (public.is_admin());

-- Aluno não consegue se liberar sozinho (só o admin muda "ativo")
create or replace function public.protege_ativo()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if new.ativo is distinct from old.ativo and not public.is_admin() then
    new.ativo := old.ativo;
  end if;
  new.email := old.email;
  return new;
end;
$$;
drop trigger if exists trg_protege_ativo on public.alunos;
create trigger trg_protege_ativo before update on public.alunos
  for each row execute function public.protege_ativo();

-- Cria a linha do aluno automaticamente quando ele faz o primeiro acesso
create or replace function public.novo_aluno()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  -- o personal (admin) não vira aluno
  if exists (select 1 from public.admins where lower(email) = lower(coalesce(new.email, ''))) then
    return new;
  end if;
  insert into public.alunos (id, nome, email, whatsapp)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'nome', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'whatsapp'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists trg_novo_aluno on auth.users;
create trigger trg_novo_aluno after insert on auth.users
  for each row execute function public.novo_aluno();

-- Fichas de treino (uma por dia da semana, ex.: "Treino A" na Segunda)
create table if not exists public.fichas (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  titulo text not null,
  dia_semana text not null default 'Segunda'
    check (dia_semana in ('Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado')),
  observacao text,
  criado_em timestamptz not null default now(),
  atualizado_em timestamptz not null default now()
);
create index if not exists fichas_aluno_idx on public.fichas(aluno_id);
alter table public.fichas enable row level security;

drop policy if exists "aluno ativo ve suas fichas" on public.fichas;
create policy "aluno ativo ve suas fichas" on public.fichas
  for select using (
    public.is_admin()
    or (aluno_id = auth.uid() and exists (select 1 from public.alunos a where a.id = auth.uid() and a.ativo))
  );
drop policy if exists "admin gerencia fichas" on public.fichas;
create policy "admin gerencia fichas" on public.fichas
  for all using (public.is_admin()) with check (public.is_admin());

-- Exercícios de cada ficha
create table if not exists public.exercicios (
  id bigint generated always as identity primary key,
  ficha_id bigint not null references public.fichas(id) on delete cascade,
  ordem int not null default 0,
  nome text not null,
  series text,          -- ex.: 3
  reps text,            -- ex.: 10-12
  carga text,           -- ex.: 20 kg / RIR 2
  descanso text,        -- ex.: 60s
  video_url text,       -- link do YouTube
  dica text
);
create index if not exists exercicios_ficha_idx on public.exercicios(ficha_id);
alter table public.exercicios enable row level security;

drop policy if exists "aluno ativo ve seus exercicios" on public.exercicios;
create policy "aluno ativo ve seus exercicios" on public.exercicios
  for select using (
    exists (
      select 1 from public.fichas f
      where f.id = ficha_id
        and (public.is_admin()
             or (f.aluno_id = auth.uid() and exists (select 1 from public.alunos a where a.id = auth.uid() and a.ativo)))
    )
  );
drop policy if exists "admin gerencia exercicios" on public.exercicios;
create policy "admin gerencia exercicios" on public.exercicios
  for all using (public.is_admin()) with check (public.is_admin());

-- Histórico de treinos concluídos
create table if not exists public.historico (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade default auth.uid(),
  ficha_id bigint references public.fichas(id) on delete set null,
  titulo text not null,
  sensacao int check (sensacao between 1 and 5),
  comentario text,
  concluido_em timestamptz not null default now()
);
create index if not exists historico_aluno_idx on public.historico(aluno_id, concluido_em desc);
alter table public.historico enable row level security;

drop policy if exists "aluno ve seu historico" on public.historico;
create policy "aluno ve seu historico" on public.historico
  for select using (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "aluno registra seu treino" on public.historico;
create policy "aluno registra seu treino" on public.historico
  for insert with check (aluno_id = auth.uid());
drop policy if exists "admin apaga historico" on public.historico;
create policy "admin apaga historico" on public.historico
  for delete using (public.is_admin());

-- =====================================================================
-- PAINEL DO PERSONAL: plano, pagamentos, anotações e evolução
-- =====================================================================
alter table public.alunos add column if not exists objetivo text;

-- Dados que só você vê (o aluno não lê esta tabela)
create table if not exists public.alunos_gestao (
  aluno_id uuid primary key references public.alunos(id) on delete cascade,
  plano text,                 -- ex.: Consultoria mensal
  valor numeric(10,2),        -- ex.: 150.00
  inicio date,
  vencimento date,            -- próxima mensalidade
  anamnese text,              -- cole aqui a anamnese / PAR-Q
  anotacoes text,             -- suas anotações privadas
  atualizado_em timestamptz not null default now()
);
alter table public.alunos_gestao enable row level security;
drop policy if exists "so admin gestao" on public.alunos_gestao;
create policy "so admin gestao" on public.alunos_gestao
  for all using (public.is_admin()) with check (public.is_admin());

-- Pagamentos recebidos (só você vê)
create table if not exists public.pagamentos (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade,
  valor numeric(10,2) not null,
  pago_em date not null default current_date,
  referencia text,            -- ex.: Janeiro
  forma text,                 -- Pix, cartão...
  criado_em timestamptz not null default now()
);
create index if not exists pagamentos_aluno_idx on public.pagamentos(aluno_id, pago_em desc);
alter table public.pagamentos enable row level security;
drop policy if exists "so admin pagamentos" on public.pagamentos;
create policy "so admin pagamentos" on public.pagamentos
  for all using (public.is_admin()) with check (public.is_admin());

-- Peso e medidas (o aluno vê e registra os dele; você vê e edita todos)
create table if not exists public.medidas (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade default auth.uid(),
  data date not null default current_date,
  peso numeric(5,1),
  gordura numeric(4,1),       -- % de gordura
  cintura numeric(5,1),
  quadril numeric(5,1),
  braco numeric(5,1),
  coxa numeric(5,1),
  obs text,
  criado_em timestamptz not null default now()
);
create index if not exists medidas_aluno_idx on public.medidas(aluno_id, data desc);
alter table public.medidas enable row level security;
drop policy if exists "ve medidas" on public.medidas;
create policy "ve medidas" on public.medidas
  for select using (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "registra medidas" on public.medidas;
create policy "registra medidas" on public.medidas
  for insert with check (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "admin edita medidas" on public.medidas;
create policy "admin edita medidas" on public.medidas
  for update using (public.is_admin()) with check (public.is_admin());
drop policy if exists "apaga medidas" on public.medidas;
create policy "apaga medidas" on public.medidas
  for delete using (aluno_id = auth.uid() or public.is_admin());

-- =====================================================================
-- MODELO EVOTRAINER: anamnese no app, check-in, cargas por série,
-- foco da ficha, RIR e cadência. Pode rodar mais de uma vez.
-- =====================================================================
alter table public.fichas add column if not exists foco text;
alter table public.exercicios add column if not exists rir text;
alter table public.exercicios add column if not exists cadencia text;

-- Anamnese que o aluno preenche no app (1 por aluno, ele atualiza)
create table if not exists public.anamneses (
  aluno_id uuid primary key references public.alunos(id) on delete cascade default auth.uid(),
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now()
);
alter table public.anamneses enable row level security;
drop policy if exists "ve anamnese" on public.anamneses;
create policy "ve anamnese" on public.anamneses
  for select using (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "aluno envia anamnese" on public.anamneses;
create policy "aluno envia anamnese" on public.anamneses
  for insert with check (aluno_id = auth.uid());
drop policy if exists "aluno atualiza anamnese" on public.anamneses;
create policy "aluno atualiza anamnese" on public.anamneses
  for update using (aluno_id = auth.uid()) with check (aluno_id = auth.uid());
drop policy if exists "admin apaga anamnese" on public.anamneses;
create policy "admin apaga anamnese" on public.anamneses
  for delete using (public.is_admin());

-- Check-in periódico (dor, fadiga, peso)
create table if not exists public.checkins (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade default auth.uid(),
  dor int check (dor between 0 and 10),
  local_dor text,
  fadiga int check (fadiga between 0 and 10),
  peso numeric(5,1),
  obs text,
  criado_em timestamptz not null default now()
);
create index if not exists checkins_aluno_idx on public.checkins(aluno_id, criado_em desc);
alter table public.checkins enable row level security;
drop policy if exists "ve checkins" on public.checkins;
create policy "ve checkins" on public.checkins
  for select using (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "aluno faz checkin" on public.checkins;
create policy "aluno faz checkin" on public.checkins
  for insert with check (aluno_id = auth.uid());
drop policy if exists "admin apaga checkin" on public.checkins;
create policy "admin apaga checkin" on public.checkins
  for delete using (public.is_admin());

-- Carga, repetições e RPE de cada série
create table if not exists public.series_log (
  id bigint generated always as identity primary key,
  aluno_id uuid not null references public.alunos(id) on delete cascade default auth.uid(),
  ficha_id bigint references public.fichas(id) on delete set null,
  exercicio text not null,
  serie int not null check (serie between 1 and 20),
  carga numeric(6,2),
  reps int check (reps between 0 and 200),
  rpe numeric(3,1) check (rpe between 0 and 10),
  criado_em timestamptz not null default now()
);
create index if not exists series_log_aluno_idx on public.series_log(aluno_id, criado_em desc);
alter table public.series_log enable row level security;
drop policy if exists "ve series" on public.series_log;
create policy "ve series" on public.series_log
  for select using (aluno_id = auth.uid() or public.is_admin());
drop policy if exists "aluno registra serie" on public.series_log;
create policy "aluno registra serie" on public.series_log
  for insert with check (aluno_id = auth.uid());
drop policy if exists "apaga serie" on public.series_log;
create policy "apaga serie" on public.series_log
  for delete using (aluno_id = auth.uid() or public.is_admin());

-- =====================================================================
-- ÚLTIMO PASSO: troque pelo e-mail do seu login no painel e rode esta linha
-- insert into public.admins (email) values ('SEU_EMAIL_AQUI') on conflict do nothing;
-- =====================================================================
