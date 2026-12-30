// GoatCounter 2.6 passes location.search separately and in the path callback.
(() => {
  const config = document.currentScript.dataset;
  if (location.origin !== "https://" + config.gpdHost ||
      window.goatcounter || document.querySelector("script[data-goatcounter]")) return;

  const gc = window.goatcounter = {
    no_onload: true,
    no_events: true,
    path: p => (config.hostname === "true" ? location.hostname : "") + p.split(/[?#]/)[0],
    referrer: value => {
      try { return new URL(value).origin; } catch { return ""; }
    },
  };
  const client = document.createElement("script");
  client.async = true;
  client.dataset.goatcounter = config.endpoint;
  client.src = config.endpoint + ".js";
  client.onload = () => {
    const getData = gc.get_data;
    if (!getData || !gc.count) return;
    gc.get_data = vars => {
      const data = getData(vars);
      delete data.s;
      // Only GoatCounter's native campaign fields, never arbitrary search input.
      const query = new URLSearchParams(data.q);
      const safe = new URLSearchParams();
      for (const key of ["utm_source", "ref", "src", "source", "utm_campaign", "campaign"]) {
        const value = query.get(key);
        if (value && /^[a-z0-9_-]{1,64}$/i.test(value)) safe.set(key, value);
      }
      data.q = safe.toString();
      return data;
    };
    let last;
    function view() {
      if (document.visibilityState !== "visible" || last === location.pathname) return;
      last = location.pathname;
      try { gc.count({path: gc.path(last)}); } catch { /* Analytics is optional. */ }
    }
    document.addEventListener("visibilitychange", view);
    for (const event of ["htmx:pushedIntoHistory", "htmx:replacedInHistory", "htmx:historyRestore"]) {
      document.addEventListener(event, view);
    }
    view();
  };
  document.head.appendChild(client);
})();
