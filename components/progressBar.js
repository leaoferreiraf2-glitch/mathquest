/** Barra de progresso do jogo */
export function renderProgressBar(container, current, total) {
  const pct = total > 0 ? Math.round((current / total) * 100) : 0;
  container.innerHTML = `
    <div class="progress-bar" aria-label="Progresso ${current} de ${total}">
      <div class="progress-bar__fill" style="width: ${pct}%"></div>
    </div>
    <span class="progress-bar__label">${pct}%</span>
  `;
}
