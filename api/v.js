// Link curto dos vídeos: /v/<id>  ->  vídeo do exercício (ver _biblioteca.js)
const BIB = require('./_biblioteca');
const MAPA = Object.fromEntries(BIB.map((e) => [e.id, e.video]));

module.exports = (req, res) => {
  const id = String((req.query && req.query.s) || '').toLowerCase().replace(/[^a-z0-9-]/g, '');
  const destino = MAPA[id];
  if (!destino) {
    res.statusCode = 302;
    res.setHeader('Location', '/');
    return res.end();
  }
  res.statusCode = 302;
  res.setHeader('Location', destino);
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.end();
};
