// Gera uma SUGESTÃO de planilha de treino com IA para o Felipe revisar no painel.
// POST /api/gerar-planilha   (só para quem está logado como admin no painel)
//
// Variáveis de ambiente na Vercel (Project > Settings > Environment Variables):
//   SUPABASE_URL, SUPABASE_ANON_KEY   -> opcionais; sem elas usa as públicas do aluno/config.js (confere se quem chama é admin)
//   e UMA das chaves de IA:
//   GEMINI_API_KEY     -> Google AI Studio (tem cota grátis; no plano grátis o Google usa os dados para melhorar produtos)
//   ANTHROPIC_API_KEY  -> Claude (pago por uso, centavos por planilha)
//   IA_MODELO (opcional) -> troca o modelo padrão
//
// A IA recebe só idade, sexo, nível, objetivo, rotina, local, equipamentos e limitações.
// Nome e telefone do aluno nunca saem do painel.
const BIB = require('./_biblioteca');
const IDS = new Set(BIB.map((e) => e.id));
const DIAS = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const ESQUEMA = {
  type: 'object',
  properties: {
    titulo: { type: 'string', description: 'Nome curto da planilha, ex.: "Hipertrofia - Fase 1"' },
    resumo: { type: 'string', description: '2 a 3 frases explicando a lógica da planilha para o aluno' },
    frequencia: { type: 'string', description: 'ex.: "3x por semana, dias alternados"' },
    duracao_semanas: { type: 'integer', description: 'quantas semanas antes de trocar a série (4 a 8)' },
    orientacoes: { type: 'array', items: { type: 'string' }, description: '4 a 7 orientações curtas: aquecimento, progressão de carga, descanso, cuidados' },
    treinos: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nome: { type: 'string', description: 'ex.: "Treino A"' },
          foco: { type: 'string', description: 'ex.: "Inferiores e glúteos"' },
          dia_sugerido: { type: 'string', enum: DIAS },
          exercicios: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string', enum: [...IDS] },
                series: { type: 'string', description: 'ex.: "3"' },
                reps: { type: 'string', description: 'ex.: "10-12" ou "30s"' },
                descanso: { type: 'string', description: 'ex.: "60s"' },
                dica: { type: 'string', description: 'uma dica curta de execução ou cadência (até 90 caracteres)' },
              },
              required: ['id', 'series', 'reps', 'descanso', 'dica'],
            },
          },
        },
        required: ['nome', 'foco', 'dia_sugerido', 'exercicios'],
      },
    },
    mensagem: { type: 'string', description: 'texto de apresentação para o WhatsApp, em primeira pessoa como o Felipe, começando com "Oi, {nome}!"' },
  },
  required: ['titulo', 'resumo', 'frequencia', 'duracao_semanas', 'orientacoes', 'treinos', 'mensagem'],
};

const SISTEMA = `Você é o assistente do Felipe Ferreira, personal trainer (CREF 071550-G/RJ) que faz consultoria online.
Monte uma planilha de treino de musculação segura e eficiente para o aluno descrito. O Felipe revisa tudo antes de enviar.
Regras:
- Use SOMENTE exercícios da biblioteca (campo "id"). Nunca invente exercícios nem links.
- Respeite o local e os equipamentos: em casa, só exercícios com peso corporal ou halteres que o aluno tenha.
- Respeite as limitações e lesões: evite exercícios que forcem a região citada e explique o cuidado nas orientações. Se houver resposta "sim" no PAR-Q, dor no peito, pressão alta não controlada, problema cardíaco ou cirurgia recente, inclua nas orientações que o aluno precisa de liberação médica antes de começar.
- Um treino por dia de treino informado (ex.: 3 dias = Treino A, B e C, ou A e B alternados se fizer mais sentido para iniciantes). Distribua os dias sugeridos com descanso entre eles.
- Volume compatível com o tempo por treino: cerca de 1 exercício a cada 7 a 8 minutos. Iniciante: 4 a 6 exercícios, 2 a 3 séries. Intermediário/avançado: 5 a 8 exercícios, 3 a 4 séries.
- Português do Brasil, linguagem simples, sem termos técnicos sem explicação.
- A "mensagem" é para o aluno receber junto com o PDF no WhatsApp: calorosa e profissional, 4 a 7 linhas, em primeira pessoa como o Felipe, comece com "Oi, {nome}!" (mantenha {nome} literalmente), explique em uma frase como a planilha foi pensada para o objetivo dele, diga que cada exercício tem um link de vídeo curto e peça para ele responder com dúvidas ou quando terminar o primeiro treino. Sem links, sem preços, no máximo 2 emojis.`;

function textoAluno(d) {
  const linhas = [
    ['Idade', d.idade], ['Sexo', d.sexo], ['Nível', d.nivel], ['Objetivo', d.objetivo],
    ['Dias de treino por semana', d.dias], ['Tempo por treino (min)', d.minutos], ['Local', d.local],
    ['Equipamentos disponíveis', d.equipamentos], ['Limitações, lesões e saúde (anamnese/PAR-Q)', d.limitacoes],
    ['Observações do Felipe', d.observacoes],
  ].filter(([, v]) => v !== undefined && v !== null && String(v).trim() !== '');
  const bib = BIB.map((e) => `${e.id} | ${e.nome} | ${e.grupo} | ${e.equip}`).join('\n');
  return `ALUNO\n${linhas.map(([k, v]) => `- ${k}: ${String(v).slice(0, 1500)}`).join('\n')}\n\nBIBLIOTECA (id | nome | grupo | equipamento)\n${bib}`;
}

async function ehAdmin(token) {
  // mesmas do aluno/config.js: URL e chave pública (a segurança fica no RLS e no is_admin)
  const url = (process.env.SUPABASE_URL || 'https://tvuhconawpbvkgbcdldb.supabase.co').replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || 'sb_publishable_1YPMvgcYuXEvOEjoQWD4GA_fPM0OSdG';
  if (!url || !anon || !token) return false;
  const r = await fetch(`${url}/rest/v1/rpc/is_admin`, {
    method: 'POST',
    headers: { apikey: anon, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!r.ok) return false;
  return (await r.json()) === true;
}

function paraGemini(s) {
  // o Gemini usa tipos em maiúsculas no responseSchema
  if (Array.isArray(s)) return s.map(paraGemini);
  if (!s || typeof s !== 'object') return s;
  const o = {};
  for (const [k, v] of Object.entries(s)) {
    if (k === 'description') continue;
    o[k] = k === 'type' ? String(v).toUpperCase() : paraGemini(v);
  }
  return o;
}

async function chamarGemini(chave, prompt) {
  const modelo = process.env.IA_MODELO || 'gemini-2.5-flash';
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SISTEMA }] },
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: { responseMimeType: 'application/json', responseSchema: paraGemini(ESQUEMA), temperature: 0.6 },
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Gemini ${r.status}: ${(j.error && j.error.message) || 'erro'}`);
  const txt = j.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  return JSON.parse(txt);
}

async function chamarClaude(chave, prompt) {
  const modelo = process.env.IA_MODELO || 'claude-haiku-5-5';
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-api-key': chave, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: modelo,
      max_tokens: 4096,
      system: SISTEMA,
      tools: [{ name: 'salvar_planilha', description: 'Entrega a planilha de treino pronta para revisão.', input_schema: ESQUEMA }],
      tool_choice: { type: 'tool', name: 'salvar_planilha' },
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`Claude ${r.status}: ${(j.error && j.error.message) || 'erro'}`);
  const bloco = (j.content || []).find((c) => c.type === 'tool_use');
  if (!bloco) throw new Error('A IA não devolveu a planilha');
  return bloco.input;
}

function limpar(p) {
  const avisos = [];
  const txt = (v, n) => String(v == null ? '' : v).slice(0, n);
  const treinos = (Array.isArray(p.treinos) ? p.treinos : []).slice(0, 7).map((t, i) => {
    const exs = (Array.isArray(t.exercicios) ? t.exercicios : []).filter((e) => {
      if (IDS.has(e.id)) return true;
      avisos.push(`Exercício fora da biblioteca removido: ${txt(e.id, 40)}`);
      return false;
    }).slice(0, 12).map((e) => ({ id: e.id, series: txt(e.series, 10), reps: txt(e.reps, 20), descanso: txt(e.descanso, 15), dica: txt(e.dica, 140) }));
    return {
      nome: txt(t.nome || `Treino ${String.fromCharCode(65 + i)}`, 40),
      foco: txt(t.foco, 60),
      dia_sugerido: DIAS.includes(t.dia_sugerido) ? t.dia_sugerido : DIAS[i % 7],
      exercicios: exs,
    };
  });
  return {
    plano: {
      titulo: txt(p.titulo, 80), resumo: txt(p.resumo, 600), frequencia: txt(p.frequencia, 80),
      duracao_semanas: Math.min(12, Math.max(2, parseInt(p.duracao_semanas, 10) || 6)),
      orientacoes: (Array.isArray(p.orientacoes) ? p.orientacoes : []).slice(0, 10).map((o) => txt(o, 240)),
      treinos, mensagem: txt(p.mensagem, 1200),
    },
    avisos,
  };
}

module.exports = async (req, res) => {
  const responder = (status, obj) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(obj)); };
  if (req.method !== 'POST') return responder(405, { erro: 'Use POST' });

  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  try {
    if (!(await ehAdmin(token))) return responder(401, { erro: 'Entre no painel com o seu e-mail de admin.' });
  } catch (e) { return responder(502, { erro: 'Não consegui conferir o login no Supabase.' }); }

  const gemini = process.env.GEMINI_API_KEY;
  const claude = process.env.ANTHROPIC_API_KEY;
  if (!gemini && !claude) return responder(503, { erro: 'Falta a chave de IA na Vercel (GEMINI_API_KEY ou ANTHROPIC_API_KEY).' });

  let dados = req.body;
  if (typeof dados === 'string') { try { dados = JSON.parse(dados); } catch { dados = {}; } }
  dados = (dados && dados.dados) || dados || {};

  try {
    const prompt = textoAluno(dados);
    const bruto = claude ? await chamarClaude(claude, prompt) : await chamarGemini(gemini, prompt);
    const out = limpar(bruto || {});
    if (!out.plano.treinos.length || !out.plano.treinos.some((t) => t.exercicios.length)) return responder(502, { erro: 'A IA devolveu uma planilha vazia. Tente de novo.' });
    return responder(200, { ...out, ia: claude ? 'claude' : 'gemini' });
  } catch (e) {
    return responder(502, { erro: 'A IA não respondeu agora: ' + String(e.message || e).slice(0, 200) });
  }
};
