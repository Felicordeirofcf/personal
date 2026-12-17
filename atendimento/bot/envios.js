// Envio automático das planilhas aprovadas em felipepersonal.com/aluno/planilha.html
//
// Como funciona: a cada ENVIO_INTERVALO_SEG segundos o robô olha no Supabase as planilhas
// com status "aprovada", pega uma de cada vez, manda o texto de apresentação e o PDF pelo
// WhatsApp (Evolution) e marca "enviada" (ou "erro", com o motivo).
// O robô só faz chamadas de saída; nada novo fica exposto na internet.
//
// Precisa no .env do servidor (nunca no site):
//   SUPABASE_URL=https://xxxx.supabase.co
//   SUPABASE_SERVICE_KEY=chave service_role (Supabase > Project Settings > API)
// Sem essas duas, o envio fica desligado e o resto do robô segue normal.

function iniciarEnvios({ evo, instancia, log, aoEnviar }) {
  const url = (process.env.SUPABASE_URL || '').replace(/\/$/, '');
  const chave = process.env.SUPABASE_SERVICE_KEY || '';
  const intervalo = Math.max(10, Number(process.env.ENVIO_INTERVALO_SEG || 20)) * 1000;
  if (!url || !chave) { log('envio de planilhas desligado (faltam SUPABASE_URL e SUPABASE_SERVICE_KEY)'); return null; }

  const cab = { apikey: chave, Authorization: `Bearer ${chave}` };
  let ocupado = false;

  async function rest(metodo, rota, corpo, extra) {
    const r = await fetch(`${url}/rest/v1/${rota}`, {
      method: metodo,
      headers: { ...cab, 'Content-Type': 'application/json', Prefer: 'return=representation', ...(extra || {}) },
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`Supabase ${r.status} ${t.slice(0, 200)}`);
    return t ? JSON.parse(t) : [];
  }

  function numero(w) {
    let n = String(w || '').replace(/\D/g, '');
    if (n.length === 10 || n.length === 11) n = '55' + n;
    return n.length >= 12 && n.length <= 13 ? n : '';
  }

  async function baixarPdf(caminho) {
    const rota = String(caminho).split('/').map(encodeURIComponent).join('/');
    const r = await fetch(`${url}/storage/v1/object/planilhas/${rota}`, { headers: cab });
    if (!r.ok) throw new Error(`PDF não encontrado (${r.status})`);
    return Buffer.from(await r.arrayBuffer()).toString('base64');
  }

  function guardarId(resp) { const id = resp && resp.key && resp.key.id; if (id && aoEnviar) aoEnviar(id); }

  async function enviarUma(p) {
    const n = numero(p.whatsapp);
    if (!n) throw new Error('WhatsApp do aluno inválido');
    if (!p.pdf_path) throw new Error('planilha sem PDF');
    const pdf = await baixarPdf(p.pdf_path);
    if (p.mensagem && p.mensagem.trim()) {
      guardarId(await evo('POST', `/message/sendText/${instancia}`, { number: n, text: p.mensagem.trim(), delay: 1200 }));
    }
    const nomeArq = 'Planilha de treino - ' + (String(p.nome_aluno || 'aluno').replace(/[^\p{L}\p{N} ]+/gu, '').trim() || 'aluno') + '.pdf';
    guardarId(await evo('POST', `/message/sendMedia/${instancia}`, {
      number: n, mediatype: 'document', mimetype: 'application/pdf', fileName: nomeArq, caption: '', media: pdf, delay: 1500,
    }));
  }

  async function ciclo() {
    if (ocupado) return;
    ocupado = true;
    try {
      const fila = await rest('GET', 'planilhas?status=eq.aprovada&select=id,nome_aluno,whatsapp,mensagem,pdf_path&order=aprovado_em.asc&limit=5');
      for (const p of fila) {
        // "pega" a planilha só se ninguém pegou antes (evita mandar duas vezes)
        const pegou = await rest('PATCH', `planilhas?id=eq.${p.id}&status=eq.aprovada`, { status: 'enviando', erro: null });
        if (!pegou.length) continue;
        try {
          await enviarUma(p);
          await rest('PATCH', `planilhas?id=eq.${p.id}`, { status: 'enviada', enviado_em: new Date().toISOString(), erro: null });
          log('planilha enviada', p.id, p.nome_aluno);
        } catch (e) {
          await rest('PATCH', `planilhas?id=eq.${p.id}`, { status: 'erro', erro: String(e.message || e).slice(0, 300) }).catch(() => {});
          log('erro ao enviar planilha', p.id, e.message);
        }
      }
    } catch (e) { log('envio de planilhas:', e.message); }
    ocupado = false;
  }

  log('envio de planilhas ligado (a cada', intervalo / 1000, 's)');
  const t = setInterval(ciclo, intervalo);
  setTimeout(ciclo, 5000);
  return { ciclo, parar: () => clearInterval(t), numero };
}

module.exports = { iniciarEnvios };
