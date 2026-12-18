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

-- O personal (e-mail na tabela admins) não aparece como aluno
create or replace function public.novo_aluno()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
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
