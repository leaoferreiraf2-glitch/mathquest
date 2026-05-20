/** Modal reutilizável */
export function openModal({ title, bodyHtml, actions = [] }) {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";
  overlay.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <header class="modal__header">
        <h3>${title}</h3>
        <button type="button" class="modal__close" aria-label="Fechar">&times;</button>
      </header>
      <div class="modal__body">${bodyHtml}</div>
      <footer class="modal__footer"></footer>
    </div>
  `;
  const footer = overlay.querySelector(".modal__footer");
  actions.forEach(({ label, className = "btn btn--secondary", onClick }) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = className;
    btn.textContent = label;
    btn.addEventListener("click", () => {
      onClick?.();
      close();
    });
    footer.appendChild(btn);
  });

  const close = () => overlay.remove();
  overlay.querySelector(".modal__close").addEventListener("click", close);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) close();
  });
  document.body.appendChild(overlay);
  requestAnimationFrame(() => overlay.classList.add("modal-overlay--visible"));
  return { close, overlay };
}
