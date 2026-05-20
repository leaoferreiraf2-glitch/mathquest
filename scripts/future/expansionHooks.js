/**
 * Hooks para expansões futuras:
 * avatares, sons, medalhas, conquistas, gráficos, IA, torneios, desafios diários
 */
export const ExpansionHooks = {
  onXpGained(player, amount) {
    // Medalhas: desbloquear por marcos de XP
    // Sounds: playSuccess(amount)
  },

  onLevelComplete(player, level) {
    // Conquistas por nível
  },

  onGameComplete(player) {
    // Torneio entre salas / desafio diário
  },

  getAvatarUrl(playerId) {
    return null; // Futuro: storage de avatares
  },

  async generateQuestionWithAI(prompt) {
    throw new Error("IA não configurada — integrar API futuramente");
  }
};
