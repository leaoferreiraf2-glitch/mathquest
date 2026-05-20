/**
 * Ranking por sala — ordenação decrescente por XP
 */
export function sortRanking(alunos) {
  return [...alunos].sort((a, b) => {
    if (b.xp !== a.xp) return b.xp - a.xp;
    if (b.nivel !== a.nivel) return b.nivel - a.nivel;
    return b.fase - a.fase;
  });
}

export function formatRankingEntry(aluno, position) {
  return {
    posicao: position,
    nome: aluno.nome,
    xp: aluno.xp ?? 0,
    nivel: aluno.nivel ?? 1,
    fase: aluno.fase ?? 0
  };
}

export function buildRankingList(alunos) {
  const sorted = sortRanking(alunos);
  return sorted.map((a, i) => formatRankingEntry(a, i + 1));
}
