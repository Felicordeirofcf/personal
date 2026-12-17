# Área do aluno (felipepersonal.com/aluno)

App que o aluno abre pelo navegador e coloca na tela do celular, sem loja de aplicativos.

- `/aluno/` — app do aluno: login, treino do dia, checklist com vídeo e cronômetro de descanso, histórico.
- `/aluno/admin.html` — seu painel: liberar alunos e montar as fichas.
- `config.js` vazio = modo demonstração (treino de exemplo, nada é salvo).

## Ligar de verdade (uma vez, ~10 min)

1. Supabase > New project (ou use um que já tenha).
2. SQL Editor > cole `supabase/area-do-aluno.sql` > Run.
3. Ainda no SQL Editor, rode com o e-mail que você vai usar no painel:
   `insert into public.admins (email) values ('seu@email.com');`
4. Authentication > URL Configuration: Site URL `https://felipepersonal.com/aluno/`
   e em Redirect URLs adicione `https://felipepersonal.com/aluno/`.
5. Project Settings > API: copie Project URL e a chave `anon public` para `aluno/config.js`.
6. Crie seu login: abra `/aluno/`, toque em "Primeiro acesso" com o e-mail do passo 3. Depois entre em `/aluno/admin.html`.

## Dia a dia

1. Aluno pagou: mande o link `felipepersonal.com/aluno` e peça para tocar em "Primeiro acesso".
2. No painel, toque em "Liberar" no nome dele e monte as fichas (dia da semana + exercícios + link do vídeo).
3. Botão "Enviar acesso no WhatsApp" manda a mensagem pronta.
4. Aluno parou de pagar: toque em "Ativo" para bloquear.

Mudou arquivos do app? Troque `VERSAO` em `sw.js` para os celulares pegarem a versão nova.
