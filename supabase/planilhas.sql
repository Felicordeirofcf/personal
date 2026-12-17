-- =====================================================================
-- GERADOR DE PLANILHA · felipepersonal.com/aluno/planilha.html
-- Rode DEPOIS do area-do-aluno.sql, em: Supabase > SQL Editor > New query > Run
-- Pode rodar mais de uma vez sem problema.
-- =====================================================================

-- Planilhas geradas. Status:
--   rascunho -> você ainda está revisando
--   aprovada -> você aprovou; o robô do WhatsApp envia em até 1 minuto
--   enviando -> o robô pegou para enviar
--   enviada  -> o aluno recebeu o texto e o PDF
--   erro     -> o robô não conseguiu enviar (o motivo fica em "erro")
create table if not exists public.planilhas (
  id bigint generated always as identity primary key,
  aluno_id uuid references public.alunos(id) on delete set null,
  nome_aluno text not null default '',
  whatsapp text,
  status text not null default 'rascunho'
    check (status in ('rascunho','aprovada','enviando','enviada','erro')),
  dados jsonb,          -- o que você preencheu para a IA
  plano jsonb,          -- a planilha revisada
  mensagem text,        -- o texto de apresentação que vai no WhatsApp
  pdf_path text,        -- caminho do PDF no Storage (bucket "planilhas")
  erro text,
  criado_em timestamptz not null default now(),
  aprovado_em timestamptz,
  enviado_em timestamptz
);
create index if not exists planilhas_status_idx on public.planilhas(status, aprovado_em);
create index if not exists planilhas_aluno_idx on public.planilhas(aluno_id, criado_em desc);
alter table public.planilhas enable row level security;
drop policy if exists "so admin planilhas" on public.planilhas;
create policy "so admin planilhas" on public.planilhas
  for all using (public.is_admin()) with check (public.is_admin());

-- Pasta privada para os PDFs (só você e o robô, com a chave de serviço, leem)
insert into storage.buckets (id, name, public)
values ('planilhas', 'planilhas', false)
on conflict (id) do nothing;

drop policy if exists "admin le pdf planilhas" on storage.objects;
create policy "admin le pdf planilhas" on storage.objects
  for select using (bucket_id = 'planilhas' and public.is_admin());
drop policy if exists "admin envia pdf planilhas" on storage.objects;
create policy "admin envia pdf planilhas" on storage.objects
  for insert with check (bucket_id = 'planilhas' and public.is_admin());
drop policy if exists "admin troca pdf planilhas" on storage.objects;
create policy "admin troca pdf planilhas" on storage.objects
  for update using (bucket_id = 'planilhas' and public.is_admin());
drop policy if exists "admin apaga pdf planilhas" on storage.objects;
create policy "admin apaga pdf planilhas" on storage.objects
  for delete using (bucket_id = 'planilhas' and public.is_admin());
