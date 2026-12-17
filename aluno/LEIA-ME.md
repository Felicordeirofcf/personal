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
2. No painel (`/aluno/admin.html`), aba Alunos: toque em "Liberar", abra o aluno e monte as fichas.
3. Em "Cadastro e plano": valor, vencimento, anamnese/PAR-Q (cole o que chegou no WhatsApp) e anotações privadas.
4. Pagou a mensalidade: "Registrar" em Pagamentos já passa o vencimento para o mês seguinte.
5. Aba Visão geral, todo dia: quem está com mensalidade vencida ou vencendo, quem está há 7 dias sem treinar,
   quem não tem ficha, quem marcou o treino como difícil. Cada um tem botão de WhatsApp com mensagem pronta.
6. Evolução: lance peso e medidas na avaliação. O aluno também registra o peso pelo Perfil no celular.
7. Aluno parou de pagar: abra o aluno e toque em "Ativo · bloquear".

O aluno nunca vê plano, valor, pagamentos, anamnese nem suas anotações (tabelas só do admin).
Atualizou o SQL? Pode rodar o arquivo inteiro de novo: ele não apaga nada.

Mudou arquivos do app? Troque `VERSAO` em `sw.js` para os celulares pegarem a versão nova.
