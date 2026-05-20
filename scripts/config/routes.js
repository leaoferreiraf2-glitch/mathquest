/**
 * Rotas centralizadas — use em links e redirecionamentos
 */
export const ROUTES = {
  home: "/",
  jogar: "/jogar/",
  admin: "/admin/"
};

/** Atualiza links com data-route no documento */
export function applyRouteLinks(root = document) {
  root.querySelectorAll("[data-route]").forEach((el) => {
    const key = el.dataset.route;
    if (ROUTES[key]) el.setAttribute("href", ROUTES[key]);
  });
}
