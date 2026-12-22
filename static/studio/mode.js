// Run before styles paint, including on a direct link to an exhibition.
(() => {
  const key = "gpd:scheme";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  function preferred() {
    try {
      const saved = localStorage.getItem(key);
      if (saved === "dark" || saved === "light") return saved;
    } catch { /* Storage is optional. */ }
    return system.matches ? "dark" : "light";
  }
  root.dataset.scheme = preferred();
  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("scheme");
    if (!button) return;
    function render(next) {
      root.dataset.scheme = next;
      button.setAttribute("aria-pressed", String(next === "dark"));
      button.title = next === "dark" ? "Switch to light mode" : "Switch to dark mode";
      button.querySelector("span").textContent = next === "dark" ? "Light" : "Dark";
    }
    render(preferred());
    button.hidden = false;
    button.addEventListener("click", () => {
      const next = root.dataset.scheme === "dark" ? "light" : "dark";
      render(next);
      try { localStorage.setItem(key, next); } catch { /* Keep the in-page choice. */ }
    });
    const sync = () => render(preferred());
    window.addEventListener("pageshow", sync);
    system.addEventListener("change", sync);
    window.addEventListener("storage", event => {
      if (event.key === key || event.key === null) sync();
    });
  });
})();
