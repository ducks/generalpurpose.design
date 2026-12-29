const root = document.documentElement;
const system = matchMedia("(prefers-color-scheme: dark)");
let choice = "system";
try {
  const saved = localStorage.getItem("gpd");
  if (["light", "dark"].includes(saved)) choice = saved;
} catch {}

function refresh() {
  root.dataset.theme =
    choice === "system" ? (system.matches ? "dark" : "light") : choice;
}
refresh();
system.addEventListener("change", refresh);
addEventListener("DOMContentLoaded", () => {
  const mode = document.querySelector("#mode");
  mode.value = choice;
  mode.hidden = false;
  mode.onchange = () => {
    choice = mode.value;
    refresh();
    try {
      localStorage.setItem("gpd", choice);
    } catch {}
  };
  const skip = document.querySelector(".skip");
  skip.hidden = false;
  skip.onclick = () => document.querySelector("main").focus();

  const copy = document.querySelector("#copy");
  if (!copy) return;
  copy.hidden = false;
  copy.onclick = async () => {
    const brief = document.querySelector("pre");
    const status = document.querySelector("[role=status]");
    try {
      await navigator.clipboard.writeText(brief.textContent);
      status.textContent = "Copied";
    } catch {
      getSelection().selectAllChildren(brief);
      status.textContent = "Text selected — copy manually";
    }
  };
});
