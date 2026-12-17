// Monta o PDF da planilha de treino (jsPDF + jspdf-autotable), com logo e links curtos clicáveis.
// No navegador: window.gerarPdfPlanilha(opcoes) -> Promise<jsPDF>
// opcoes = { plano, aluno: { nome, objetivo }, biblioteca: [{id,nome}], logoDataUrl, site, whatsapp, cref, personal }
(function (raiz) {
  'use strict';

  var LARANJA = [249, 115, 22];
  var ESCURO = [9, 9, 11];
  var CINZA = [113, 113, 122];
  var AZUL = [29, 78, 216];

  function dataBR(d) {
    d = d || new Date();
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function foneBR(n) {
    var s = String(n || '').replace(/\D/g, '').replace(/^55/, '');
    if (s.length === 11) return '(' + s.slice(0, 2) + ') ' + s.slice(2, 7) + '-' + s.slice(7);
    if (s.length === 10) return '(' + s.slice(0, 2) + ') ' + s.slice(2, 6) + '-' + s.slice(6);
    return s;
  }
  // jsPDF usa fontes padrão (WinAnsi): tira emojis e caracteres que ela não desenha
  function limpo(s) {
    return String(s == null ? '' : s)
      .replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/[\u2013\u2014]/g, '-')
      .replace(/[^\u0000-\u00FF]/g, '').trim();
  }

  function gerar(jsPDF, o) {
    var plano = o.plano || {};
    var aluno = o.aluno || {};
    var site = (o.site || 'https://www.felipepersonal.com').replace(/\/$/, '');
    var siteCurto = site.replace(/^https?:\/\//, '');
    var nomes = {};
    (o.biblioteca || []).forEach(function (e) { nomes[e.id] = e.nome; });

    var doc = new jsPDF({ unit: 'mm', format: 'a4' });
    var L = doc.internal.pageSize.getWidth();
    var A = doc.internal.pageSize.getHeight();
    var M = 14;

    // ---------- cabeçalho ----------
    doc.setFillColor.apply(doc, ESCURO);
    doc.rect(0, 0, L, 34, 'F');
    doc.setFillColor.apply(doc, LARANJA);
    doc.rect(0, 34, L, 1.2, 'F');
    var xTxt = M;
    if (o.logoDataUrl) {
      try { doc.addImage(o.logoDataUrl, 'PNG', M, 7, 20, 20); xTxt = M + 25; } catch (e) { /* sem logo */ }
    }
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(17);
    doc.text(limpo(o.personal || 'Felipe Ferreira').toUpperCase(), xTxt, 16);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.setTextColor.apply(doc, LARANJA);
    doc.text(limpo('Personal Trainer · ' + (o.cref || 'CREF 071550-G/RJ')), xTxt, 22);
    doc.setTextColor(212, 212, 216);
    doc.text(siteCurto, xTxt, 27);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10);
    doc.text('PLANILHA DE TREINO', L - M, 16, { align: 'right' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
    doc.text(dataBR(o.data ? new Date(o.data) : null), L - M, 22, { align: 'right' });

    // ---------- dados do aluno ----------
    var y = 46;
    doc.setTextColor.apply(doc, ESCURO);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15);
    doc.text(limpo(aluno.nome || 'Aluno'), M, y);
    y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor.apply(doc, CINZA);
    if (plano.titulo) { doc.text(limpo(plano.titulo), M, y); y += 5; }

    var fatos = [];
    if (aluno.objetivo) fatos.push(['Objetivo', aluno.objetivo]);
    if (plano.frequencia) fatos.push(['Frequência', plano.frequencia]);
    if (plano.duracao_semanas) fatos.push(['Duração', plano.duracao_semanas + ' semanas']);
    if (fatos.length) {
      y += 2;
      var w = (L - 2 * M) / fatos.length;
      fatos.forEach(function (f, i) {
        var x = M + i * w;
        doc.setFillColor(244, 244, 245);
        doc.roundedRect(x, y, w - 3, 17, 2, 2, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor.apply(doc, CINZA);
        doc.text(limpo(f[0]).toUpperCase(), x + 3, y + 5);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor.apply(doc, ESCURO);
        doc.text(doc.splitTextToSize(limpo(f[1]), w - 8).slice(0, 2), x + 3, y + 10);
      });
      y += 22;
    }

    if (plano.resumo) {
      doc.setFont('helvetica', 'normal'); doc.setFontSize(10); doc.setTextColor(63, 63, 70);
      var linhas = doc.splitTextToSize(limpo(plano.resumo), L - 2 * M);
      doc.text(linhas, M, y + 2);
      y += linhas.length * 4.6 + 4;
    }

    doc.setFont('helvetica', 'italic'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, CINZA);
    doc.text('Toque no link de cada exercício para ver o vídeo curto da execução.', M, y + 1);
    y += 5;

    // ---------- treinos ----------
    (plano.treinos || []).forEach(function (t) {
      var corpo = [];
      var extra = [];
      (t.exercicios || []).forEach(function (e, i) {
        corpo.push([String(i + 1), limpo(nomes[e.id] || e.nome || e.id), limpo(e.series), limpo(e.reps), limpo(e.descanso), 'Ver vídeo']);
        extra.push({ url: site + '/v/' + e.id, dica: e.dica ? limpo(e.dica) : '' });
      });

      if (y > A - 50) { doc.addPage(); y = 18; }
      doc.setFillColor.apply(doc, LARANJA);
      doc.roundedRect(M, y, L - 2 * M, 9, 1.5, 1.5, 'F');
      doc.setTextColor.apply(doc, ESCURO);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11);
      doc.text(limpo(t.nome || 'Treino').toUpperCase() + (t.foco ? '  ·  ' + limpo(t.foco) : ''), M + 3, y + 6);
      if (t.dia_sugerido) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
        doc.text(limpo('Sugestão: ' + t.dia_sugerido), L - M - 3, y + 6, { align: 'right' });
      }
      y += 10;

      doc.autoTable({
        startY: y,
        margin: { left: M, right: M, bottom: 18 },
        head: [['#', 'Exercício', 'Séries', 'Reps', 'Descanso', 'Vídeo']],
        body: corpo,
        theme: 'plain',
        rowPageBreak: 'avoid',
        styles: { font: 'helvetica', fontSize: 9.5, textColor: ESCURO, cellPadding: { top: 2.4, bottom: 2.4, left: 2, right: 2 }, valign: 'middle', lineColor: [228, 228, 231], lineWidth: { bottom: 0.2 } },
        headStyles: { fontStyle: 'bold', fontSize: 7.5, textColor: CINZA, fillColor: [244, 244, 245], lineWidth: 0 },
        columnStyles: {
          0: { cellWidth: 7, halign: 'center', textColor: LARANJA, fontStyle: 'bold' },
          1: { fontStyle: 'bold' },
          2: { cellWidth: 15, halign: 'center' },
          3: { cellWidth: 22, halign: 'center' },
          4: { cellWidth: 18, halign: 'center' },
          5: { cellWidth: 22, textColor: AZUL, fontSize: 8.5, fontStyle: 'bold' },
        },
        didParseCell: function (h) {
          // exercício: nome em negrito + dica em itálico cinza (as linhas da dica entram no cálculo da altura)
          if (h.section === 'body' && h.column.index === 1) {
            var x = extra[h.row.index] || {};
            if (x.dica) {
              doc.setFont('helvetica', 'italic'); doc.setFontSize(8);
              var largura = h.column.width || (L - 2 * M - 84);
              h.cell._dica = doc.splitTextToSize('Dica: ' + x.dica, Math.max(30, largura - 4));
              h.cell.text = h.cell.text.concat(h.cell._dica.map(function () { return ' '; }));
            }
          }
        },
        willDrawCell: function (h) {
          if (h.section === 'body' && h.column.index === 1 && h.cell._dica) {
            h.cell._nome = h.cell.text[0];
            h.cell.text = [];
          }
        },
        didDrawCell: function (h) {
          if (h.section !== 'body') return;
          var x = extra[h.row.index] || {};
          if (h.column.index === 1 && h.cell._dica) {
            var topo = h.cell.y + 2.4 + 3.2;
            doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, ESCURO);
            doc.text(h.cell._nome, h.cell.x + 2, topo);
            doc.setFont('helvetica', 'italic'); doc.setFontSize(8); doc.setTextColor.apply(doc, CINZA);
            doc.text(h.cell._dica, h.cell.x + 2, topo + 4.3);
          }
          if (h.column.index === 5 && x.url) {
            doc.link(h.cell.x, h.cell.y, h.cell.width, h.cell.height, { url: x.url });
            doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5);
            var tw = doc.getTextWidth('Ver vídeo');
            var ty = h.cell.y + h.cell.height / 2 + 1.5;
            doc.setDrawColor.apply(doc, AZUL); doc.setLineWidth(0.2);
            doc.line(h.cell.x + 2, ty, h.cell.x + 2 + tw, ty);
          }
        },
      });
      y = doc.lastAutoTable.finalY + 7;
    });

    // ---------- orientações ----------
    var ori = (plano.orientacoes || []).filter(Boolean);
    if (ori.length) {
      if (y > A - 45) { doc.addPage(); y = 18; }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(11); doc.setTextColor.apply(doc, ESCURO);
      doc.text('ORIENTAÇÕES', M, y); y += 2;
      doc.setFillColor.apply(doc, LARANJA); doc.rect(M, y, 18, 0.8, 'F'); y += 5;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(63, 63, 70);
      ori.forEach(function (t) {
        var ls = doc.splitTextToSize(limpo(t), L - 2 * M - 6);
        if (y + ls.length * 4.4 > A - 20) { doc.addPage(); y = 18; }
        doc.setFillColor.apply(doc, LARANJA); doc.circle(M + 1.2, y - 1.2, 0.9, 'F');
        doc.text(ls, M + 5, y);
        y += ls.length * 4.4 + 1.8;
      });
    }

    // ---------- rodapé em todas as páginas ----------
    var total = doc.internal.getNumberOfPages();
    for (var p = 1; p <= total; p++) {
      doc.setPage(p);
      doc.setDrawColor(228, 228, 231); doc.setLineWidth(0.2);
      doc.line(M, A - 12, L - M, A - 12);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor.apply(doc, CINZA);
      var rod = limpo((o.personal || 'Felipe Ferreira') + ' · ' + (o.cref || 'CREF 071550-G/RJ') + (o.whatsapp ? ' · WhatsApp ' + foneBR(o.whatsapp) : '') + ' · ' + siteCurto);
      doc.text(rod, M, A - 7);
      doc.text(p + '/' + total, L - M, A - 7, { align: 'right' });
    }
    return doc;
  }

  function gerarPdfPlanilha(o) {
    var J = (raiz.jspdf && raiz.jspdf.jsPDF) || raiz.jsPDF;
    return Promise.resolve(gerar(J, o));
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { gerar: gerar, limpo: limpo };
  else raiz.gerarPdfPlanilha = gerarPdfPlanilha;
})(typeof window !== 'undefined' ? window : globalThis);
