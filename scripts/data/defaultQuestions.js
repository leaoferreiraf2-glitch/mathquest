/**
 * Banco inicial: 7 níveis × 5 questões = 35 desafios
 * Expansível via painel admin / Firestore
 */
export const DEFAULT_SALAS = [
  { id: "9a", nome: "9º A" },
  { id: "9b", nome: "9º B" },
  { id: "9c", nome: "9º C" },
  { id: "2a", nome: "2º A" },
  { id: "3b", nome: "3º B" }
];

export const LEVEL_LABELS = {
  1: "Muito fácil",
  2: "Fácil",
  3: "Médio",
  4: "Médio avançado",
  5: "Difícil",
  6: "Padrão SAEB / Prova Brasil",
  7: "Avançado"
};

export const DEFAULT_QUESTIONS = [
  // Nível 1 — Muito fácil
  { nivel: 1, ordem: 1, enunciado: "Quanto é 2 + 3?", alternativas: ["4", "5", "6", "7"], correta: 1 },
  { nivel: 1, ordem: 2, enunciado: "Qual número vem depois de 9?", alternativas: ["8", "10", "11", "12"], correta: 1 },
  { nivel: 1, ordem: 3, enunciado: "João tem 4 balas e ganhou mais 2. Quantas balas ele tem agora?", alternativas: ["5", "6", "7", "8"], correta: 1 },
  { nivel: 1, ordem: 4, enunciado: "Quantos lados tem um quadrado?", alternativas: ["3", "4", "5", "6"], correta: 1 },
  { nivel: 1, ordem: 5, enunciado: "Metade de 10 é:", alternativas: ["4", "5", "6", "8"], correta: 1 },

  // Nível 2 — Fácil
  { nivel: 2, ordem: 1, enunciado: "Quanto é 12 − 7?", alternativas: ["4", "5", "6", "7"], correta: 1 },
  { nivel: 2, ordem: 2, enunciado: "3 × 4 = ?", alternativas: ["7", "10", "12", "14"], correta: 2 },
  { nivel: 2, ordem: 3, enunciado: "Qual fração representa metade?", alternativas: ["1/4", "1/2", "2/3", "3/4"], correta: 1 },
  { nivel: 2, ordem: 4, enunciado: "Um relógio marca 3 horas. Quantos minutos são 1 hora?", alternativas: ["30", "45", "60", "90"], correta: 2 },
  { nivel: 2, ordem: 5, enunciado: "A dezena de 47 é:", alternativas: ["4", "7", "40", "47"], correta: 0 },

  // Nível 3 — Médio
  { nivel: 3, ordem: 1, enunciado: "Quanto é 15% de 200?", alternativas: ["20", "25", "30", "35"], correta: 2 },
  { nivel: 3, ordem: 2, enunciado: "Resolva: 48 ÷ 6", alternativas: ["6", "7", "8", "9"], correta: 2 },
  { nivel: 3, ordem: 3, enunciado: "A soma dos ângulos internos de um triângulo é:", alternativas: ["90°", "180°", "270°", "360°"], correta: 1 },
  { nivel: 3, ordem: 4, enunciado: "Qual é o MMC de 4 e 6?", alternativas: ["8", "10", "12", "24"], correta: 2 },
  { nivel: 3, ordem: 5, enunciado: "2³ = ?", alternativas: ["4", "6", "8", "9"], correta: 2 },

  // Nível 4 — Médio avançado
  { nivel: 4, ordem: 1, enunciado: "Resolva a equação: x + 5 = 12", alternativas: ["5", "6", "7", "8"], correta: 2 },
  { nivel: 4, ordem: 2, enunciado: "A área de um retângulo de base 8 cm e altura 5 cm é:", alternativas: ["13 cm²", "26 cm²", "40 cm²", "80 cm²"], correta: 2 },
  { nivel: 4, ordem: 3, enunciado: "√81 = ?", alternativas: ["7", "8", "9", "10"], correta: 2 },
  { nivel: 4, ordem: 4, enunciado: "Em uma proporção 2/3 = x/12, x vale:", alternativas: ["6", "8", "9", "18"], correta: 1 },
  { nivel: 4, ordem: 5, enunciado: "O oposto de −15 é:", alternativas: ["−15", "0", "15", "1/15"], correta: 2 },

  // Nível 5 — Difícil
  { nivel: 5, ordem: 1, enunciado: "Fatorial de 5 (5!) é:", alternativas: ["60", "100", "120", "720"], correta: 2 },
  { nivel: 5, ordem: 2, enunciado: "Em um triângulo retângulo com catetos 6 e 8, a hipotenusa mede:", alternativas: ["9", "10", "12", "14"], correta: 1 },
  { nivel: 5, ordem: 3, enunciado: "A probabilidade de sair cara em um lançamento de moeda é:", alternativas: ["1/4", "1/3", "1/2", "2/3"], correta: 2 },
  { nivel: 5, ordem: 4, enunciado: "O volume de um cubo de aresta 3 cm é:", alternativas: ["9 cm³", "18 cm³", "27 cm³", "36 cm³"], correta: 2 },
  { nivel: 5, ordem: 5, enunciado: "Qual é o valor de π aproximado (duas casas)?", alternativas: ["2,14", "3,12", "3,14", "3,41"], correta: 2 },

  // Nível 6 — SAEB / Prova Brasil
  { nivel: 6, ordem: 1, enunciado: "Uma escola tem 240 alunos. 3/8 são do turno da tarde. Quantos alunos estudam à tarde?", alternativas: ["80", "90", "100", "120"], correta: 1 },
  { nivel: 6, ordem: 2, enunciado: "Um produto custava R$ 80,00 e teve aumento de 25%. Qual o novo preço?", alternativas: ["R$ 90,00", "R$ 95,00", "R$ 100,00", "R$ 105,00"], correta: 2 },
  { nivel: 6, ordem: 3, enunciado: "Em um gráfico de barras, a turma A leu 40 livros e a turma B leu 25. A diferença é:", alternativas: ["10", "15", "20", "65"], correta: 1 },
  { nivel: 6, ordem: 4, enunciado: "Um terreno retangular mede 20 m por 15 m. Se 1/4 é jardim, a área do jardim é:", alternativas: ["50 m²", "60 m²", "75 m²", "300 m²"], correta: 2 },
  { nivel: 6, ordem: 5, enunciado: "A média das notas 6, 7, 8 e 9 é:", alternativas: ["7", "7,5", "8", "8,5"], correta: 1 },

  // Nível 7 — Avançado
  { nivel: 7, ordem: 1, enunciado: "Resolva: 2x² − 8 = 0 (x > 0)", alternativas: ["x = 2", "x = 3", "x = 4", "x = 6"], correta: 0 },
  { nivel: 7, ordem: 2, enunciado: "Em PA, a₁ = 3 e r = 4. O 10º termo é:", alternativas: ["36", "39", "40", "43"], correta: 1 },
  { nivel: 7, ordem: 3, enunciado: "log₂(32) = ?", alternativas: ["4", "5", "6", "16"], correta: 1 },
  { nivel: 7, ordem: 4, enunciado: "Sen 90° (em graus) vale:", alternativas: ["0", "0,5", "1", "√2/2"], correta: 2 },
  { nivel: 7, ordem: 5, enunciado: "Uma função f(x) = 2x + 1. Qual f(−3)?", alternativas: ["−7", "−5", "−4", "5"], correta: 1 }
];

export const TOTAL_QUESTIONS = DEFAULT_QUESTIONS.length;
export const TOTAL_LEVELS = 7;
export const QUESTIONS_PER_LEVEL = 5;
