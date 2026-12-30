// The radios work on their own. Only the preference needs persistence.
(() => {
  const key = "live-noods:lighting";
  const controls = document.querySelector(".lighting");
  function restore() {
    try {
      const value = localStorage.getItem(key) === "day" ? "day" : "night";
      controls.querySelector('input[value="' + value + '"]').checked = true;
    } catch { /* Browsing without storage still supports the selector. */ }
  }
  restore();
  controls.addEventListener("change", event => {
    try { localStorage.setItem(key, event.target.value); } catch {}
  });
  // History traversal can restore older form values after a page loads.
  window.addEventListener("pageshow", restore);
  window.addEventListener("popstate", () => requestAnimationFrame(restore));
  window.addEventListener("storage", event => {
    if (event.key === key || event.key === null) restore();
  });
})();

const skip = document.querySelector(".skip");
skip.hidden = false;
skip.onclick = () => document.querySelector("main").focus();
