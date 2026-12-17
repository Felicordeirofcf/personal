// Lista de exercícios com vídeo, usada pelo gerador de planilha (/aluno/planilha.html)
const BIB = require('./_biblioteca');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end(JSON.stringify(BIB.map(({ id, nome, grupo, equip, video }) => ({ id, nome, grupo, equip, video, curto: '/v/' + id }))));
};
