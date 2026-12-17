// Biblioteca de exercícios com vídeo curto conferido (YouTube Shorts / vídeos curtos).
// Cada vídeo foi aberto e conferido (título e canal) em 17/12/2026.
// Link curto de cada um: https://www.felipepersonal.com/v/<id>
// Para trocar por um vídeo seu (TikTok ou YouTube), troque só o "video" e o "canal".
// A IA só pode escolher exercícios desta lista, então todo exercício da planilha tem vídeo.
module.exports = [
  // ---------------- Pernas e glúteos ----------------
  { id: 'agachamento-livre', nome: 'Agachamento livre', grupo: 'Pernas', equip: 'barra ou peso corporal', video: 'https://www.youtube.com/shorts/edmJPXbUTsM', canal: 'Isabella Duarte Personal Online' },
  { id: 'agachamento-taca', nome: 'Agachamento taça (goblet)', grupo: 'Pernas', equip: 'halter ou kettlebell', video: 'https://www.youtube.com/shorts/FBTP6Wi4glY', canal: 'Anna Koffke Personal Online' },
  { id: 'agachamento-sumo', nome: 'Agachamento sumô com halter', grupo: 'Pernas', equip: 'halter', video: 'https://www.youtube.com/shorts/fpAr81wkDAI', canal: 'Isabella Duarte Personal Online' },
  { id: 'agachamento-bulgaro', nome: 'Agachamento búlgaro', grupo: 'Pernas', equip: 'banco e halteres', video: 'https://www.youtube.com/shorts/Uhxu5iJfB48', canal: 'Mari Eiras' },
  { id: 'afundo', nome: 'Afundo com halteres', grupo: 'Pernas', equip: 'halteres ou peso corporal', video: 'https://www.youtube.com/shorts/maQ8rV3Ua7A', canal: 'Isabella Duarte Personal Online' },
  { id: 'leg-press', nome: 'Leg press 45°', grupo: 'Pernas', equip: 'máquina', video: 'https://www.youtube.com/shorts/ptbCZAaF3S0', canal: 'Isabella Duarte Personal Online' },
  { id: 'cadeira-extensora', nome: 'Cadeira extensora', grupo: 'Pernas', equip: 'máquina', video: 'https://www.youtube.com/shorts/GcWsKoElyMo', canal: 'Isabella Duarte Personal Online' },
  { id: 'mesa-flexora', nome: 'Mesa flexora', grupo: 'Pernas', equip: 'máquina', video: 'https://www.youtube.com/shorts/zBaD3-kxUlI', canal: 'Isabella Duarte Personal Online' },
  { id: 'cadeira-flexora', nome: 'Cadeira flexora', grupo: 'Pernas', equip: 'máquina', video: 'https://www.youtube.com/shorts/0CV00OxlmjE', canal: 'Iridium Labs' },
  { id: 'stiff', nome: 'Stiff com halteres', grupo: 'Pernas', equip: 'halteres', video: 'https://www.youtube.com/shorts/hTSsiQaS9pU', canal: 'Vida Fitness por Iury Ribeiro' },
  { id: 'elevacao-pelvica', nome: 'Elevação pélvica', grupo: 'Glúteos', equip: 'banco e barra ou peso corporal', video: 'https://www.youtube.com/shorts/jlN46dzuNG4', canal: 'Tua Saúde' },
  { id: 'cadeira-abdutora', nome: 'Cadeira abdutora', grupo: 'Glúteos', equip: 'máquina', video: 'https://www.youtube.com/shorts/-FxJnT_way8', canal: 'Rafael Nobre Personal' },
  { id: 'panturrilha-em-pe', nome: 'Elevação de panturrilha em pé', grupo: 'Panturrilha', equip: 'máquina, step ou peso corporal', video: 'https://www.youtube.com/watch?v=cklp_Xh5V8M', canal: 'Four Fit Academia' },
  // ---------------- Peito ----------------
  { id: 'supino-reto-barra', nome: 'Supino reto com barra', grupo: 'Peito', equip: 'barra e banco', video: 'https://www.youtube.com/shorts/ZINbHcRi3U8', canal: 'BlueFit (Leandro Twin)' },
  { id: 'supino-reto-halteres', nome: 'Supino reto com halteres', grupo: 'Peito', equip: 'halteres e banco', video: 'https://www.youtube.com/shorts/bn9G5uUcvUw', canal: 'Savio Zanirati' },
  { id: 'supino-inclinado-halteres', nome: 'Supino inclinado com halteres', grupo: 'Peito', equip: 'halteres e banco', video: 'https://www.youtube.com/shorts/V7hYaLQel4g', canal: 'Matheus Nascimento' },
  { id: 'peck-deck', nome: 'Crucifixo na máquina (peck deck / voador)', grupo: 'Peito', equip: 'máquina', video: 'https://www.youtube.com/shorts/mwBoC7qqXpc', canal: 'Lukas Rodrigues Treinador' },
  { id: 'flexao', nome: 'Flexão de braço', grupo: 'Peito', equip: 'peso corporal', video: 'https://www.youtube.com/watch?v=Azw6BZ8-wSM', canal: 'Projeto Calistenia - Gabriel Dias' },
  { id: 'flexao-joelhos', nome: 'Flexão de braço com apoio dos joelhos', grupo: 'Peito', equip: 'peso corporal', video: 'https://www.youtube.com/shorts/h5ClL5IYzog', canal: 'Treino em Foco' },
  // ---------------- Costas ----------------
  { id: 'puxada-frontal', nome: 'Puxada frontal na polia', grupo: 'Costas', equip: 'polia', video: 'https://www.youtube.com/shorts/gUfVYr5AaYE', canal: 'Musculação com Marcos' },
  { id: 'remada-baixa', nome: 'Remada baixa com triângulo', grupo: 'Costas', equip: 'polia', video: 'https://www.youtube.com/shorts/nqyKaHtot_A', canal: 'TreinaComigo21' },
  { id: 'remada-curvada', nome: 'Remada curvada com barra', grupo: 'Costas', equip: 'barra', video: 'https://www.youtube.com/shorts/kbZm59Jtgkg', canal: 'Personal Gustavo Teixeira' },
  { id: 'remada-unilateral', nome: 'Remada unilateral com halter (serrote)', grupo: 'Costas', equip: 'halter e banco', video: 'https://www.youtube.com/shorts/dqVGn298xGw', canal: 'Isabella Duarte Personal Online' },
  // ---------------- Ombros ----------------
  { id: 'desenvolvimento-halteres', nome: 'Desenvolvimento sentado com halteres', grupo: 'Ombros', equip: 'halteres e banco', video: 'https://www.youtube.com/shorts/nuN5RPNpIuE', canal: 'TreinaComigo21' },
  { id: 'elevacao-lateral', nome: 'Elevação lateral com halteres', grupo: 'Ombros', equip: 'halteres', video: 'https://www.youtube.com/shorts/XMMRx3qM_aA', canal: 'Isabella Duarte Personal Online' },
  { id: 'face-pull', nome: 'Face pull na polia', grupo: 'Ombros', equip: 'polia com corda', video: 'https://www.youtube.com/shorts/p4U6b1wwhww', canal: 'Isabella Duarte Personal Online' },
  // ---------------- Braços ----------------
  { id: 'rosca-direta-barra', nome: 'Rosca direta com barra', grupo: 'Bíceps', equip: 'barra', video: 'https://www.youtube.com/shorts/G393BnCnor8', canal: 'Prof. Matheus Gomes' },
  { id: 'rosca-direta-halter', nome: 'Rosca direta com halteres', grupo: 'Bíceps', equip: 'halteres', video: 'https://www.youtube.com/shorts/BZJZTi6WvlU', canal: 'Pedro Almeida' },
  { id: 'rosca-martelo', nome: 'Rosca martelo', grupo: 'Bíceps', equip: 'halteres', video: 'https://www.youtube.com/shorts/L1JXNs-MgXg', canal: 'Treinador Gui Xavier' },
  { id: 'triceps-pulley', nome: 'Tríceps pulley', grupo: 'Tríceps', equip: 'polia', video: 'https://www.youtube.com/shorts/6QhCR_pJvMM', canal: 'Rafael Figueiredo Personal Trainer' },
  { id: 'triceps-corda', nome: 'Tríceps na corda', grupo: 'Tríceps', equip: 'polia com corda', video: 'https://www.youtube.com/shorts/0C6tpFgUKC4', canal: 'Pedro Almeida' },
  { id: 'triceps-frances', nome: 'Tríceps francês com halter', grupo: 'Tríceps', equip: 'halter', video: 'https://www.youtube.com/shorts/5uolmk0hgP0', canal: 'Isabella Duarte Personal Online' },
  // ---------------- Abdômen ----------------
  { id: 'prancha', nome: 'Prancha abdominal', grupo: 'Abdômen', equip: 'peso corporal', video: 'https://www.youtube.com/shorts/rttTAImJW-A', canal: 'Mari Eiras' },
  { id: 'abdominal-supra', nome: 'Abdominal supra no solo', grupo: 'Abdômen', equip: 'peso corporal', video: 'https://www.youtube.com/shorts/AZiKjSjipMo', canal: 'BlueFit (Leandro Twin)' },
];
