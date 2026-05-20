/** Lista de ranking HTML */
export function renderRankingList(container, entries, { emptyMessage } = {}) {
  if (!entries.length) {
    container.innerHTML = `<p class="empty-state">${emptyMessage || "Nenhum aluno no ranking ainda."}</p>`;
    return;
  }
  container.innerHTML = entries
    .map(
      (e, i) => `
    <article class="rank-item ${i < 3 ? `rank-item--top${i + 1}` : ""}" data-pos="${e.posicao}">
      <span class="rank-item__pos">${e.posicao}º</span>
      <div class="rank-item__info">
        <strong>${escapeHtml(e.nome)}</strong>
        <span class="rank-item__meta">Nível ${e.nivel} · Fase ${e.fase}</span>
      </div>
      <span class="rank-item__xp">${e.xp} XP</span>
    </article>
  `
    )
    .join("");
}

function escapeHtml(str) {
  const d = document.createElement("div");
  d.textContent = str;
  return d.innerHTML;
}
