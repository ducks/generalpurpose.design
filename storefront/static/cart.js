(() => {
  const catalog = JSON.parse(document.getElementById("catalog").textContent);
  const products = new Map(catalog.map(item => [item.id, item]));
  const key = "mainline:cart:v1";
  const count = document.getElementById("count");
  const status = document.querySelector('[role="status"]');
  const form = document.getElementById("order");
  const cart = document.getElementById("cart");
  const clear = document.getElementById("clear");
  const money = cents => "$" + (cents / 100).toFixed(2);
  const validQty = n => Number.isInteger(n) && n > 0 && n <= 99;
  const signature = row => [row.id, row.format, row.weeks].join("/");
  let persistent = true;
  let rows = [];

  function valid(row) {
    if (!row || !products.has(row.id) || !validQty(row.qty)) return false;
    if (row.id === "mug") return row.format === "" && row.weeks === 0;
    return ["Whole bean", "Ground"].includes(row.format) && [0, 1, 2, 4].includes(row.weeks);
  }

  function load() {
    if (!persistent) return;
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      rows = Array.isArray(data) ? data.filter(valid) : [];
    } catch (error) {
      if (error instanceof SyntaxError) rows = [];
      else persistent = false;
    }
  }

  function describe(row) {
    const cadence = row.weeks === 1 ? "Every week" :
      row.weeks ? "Every " + row.weeks + " weeks" : "One time";
    return [products.get(row.id).name, row.format, cadence].filter(Boolean).join(" · ");
  }

  function announce(text) {
    if (status) status.textContent = text + (persistent ? "" :
      " Storage is unavailable. Changes last only on this page.");
  }

  function save(message, totalsOnly = false) {
    try {
      if (rows.length) localStorage.setItem(key, JSON.stringify(rows));
      else localStorage.removeItem(key);
    } catch {
      persistent = false;
    }
    render(totalsOnly);
    announce(message);
  }

  function element(tag, text) {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  }

  function render(totalsOnly = false) {
    const units = rows.reduce((total, row) => total + row.qty, 0);
    count.textContent = units;
    count.hidden = !units;
    if (!cart) return;
    const subtotal = rows.reduce((sum, row) => sum + products.get(row.id).price * row.qty, 0);
    if (totalsOnly) {
      cart.querySelector("h2").textContent = "Subtotal · " + money(subtotal);
      return;
    }
    cart.replaceChildren();
    clear.hidden = !units;
    if (!units) {
      cart.append(element("h2", "Your cart is empty."));
      return;
    }
    rows.forEach((row, i) => {
      const product = products.get(row.id);
      const line = element("div", "");
      line.className = "line";
      const cost = product.price * row.qty;
      const detail = element("div", "");
      detail.append(element("strong", describe(row)), element("span", money(product.price) + " each"));
      const qty = document.createElement("input");
      qty.type = "number";
      qty.required = true;
      qty.min = 1;
      qty.max = 99;
      qty.value = row.qty;
      qty.setAttribute("aria-label", "Quantity for " + describe(row));
      const amount = element("b", money(cost));
      qty.oninput = () => {
        if (!validQty(qty.valueAsNumber)) return;
        row.qty = qty.valueAsNumber;
        amount.textContent = money(row.qty * product.price);
        save("Quantity updated for " + product.name + ".", true);
      };
      qty.onchange = () => {
        if (!validQty(qty.valueAsNumber)) {
          qty.value = row.qty;
          announce("Choose a whole quantity between 1 and 99.");
          return;
        }
      };
      const remove = element("button", "Remove");
      remove.setAttribute("aria-label", "Remove " + describe(row));
      remove.onclick = () => {
        rows.splice(i, 1);
        save(product.name + " removed.");
        (cart.querySelectorAll("button")[Math.min(i, rows.length - 1)] ||
          document.querySelector(".actions a")).focus();
      };
      line.append(detail, qty, amount, remove);
      cart.append(line);
    });
    cart.append(element("h2", "Subtotal · " + money(subtotal)));
    if (rows.some(r => r.weeks)) cart.append(element("p", "Includes the first delivery of each regular service."));
  }

  if (form) {
    function selection() {
      const fields = new FormData(form);
      return { id: fields.get("product"), format: fields.get("format") || "",
        weeks: Number(fields.get("weeks")), qty: Number(fields.get("qty")) };
    }

    function review() {
      const row = selection();
      const product = products.get(row.id);
      document.querySelectorAll("[data-field]").forEach(node => {
        node.textContent = product[node.dataset.field];
      });
      document.querySelector("[data-price]").textContent = money(product.price);
      form.querySelector("output").textContent = validQty(row.qty)
        ? row.qty + " × " + describe(row) + " · " + money(product.price * row.qty) +
          (row.weeks ? " per delivery" : "")
        : "Choose a whole quantity between 1 and 99.";
    }
    form.oninput = () => { announce(""); review(); };
    form.onsubmit = event => {
      event.preventDefault();
      const row = selection();
      if (!valid(row)) return;
      load();
      const prior = rows.find(other => signature(row) === signature(other));
      if (prior && prior.qty + row.qty > 99) {
        announce("Limit of 99 per selection. Edit the quantity in your cart.");
        return;
      }
      if (prior) prior.qty += row.qty;
      else rows.push(row);
      save("Added " + row.qty + " × " + products.get(row.id).name + " to your demo cart.");
    };
    form.hidden = false;
    window.addEventListener("pageshow", review);
    review();
  }
  if (clear) clear.onclick = () => {
    rows = [];
    save("Cart reset.");
    document.querySelector(".actions a").focus();
  };
  function restore() { load(); render(); }
  restore();
  window.addEventListener("pageshow", restore);
  window.addEventListener("storage", e => { if (!e.key || e.key === key) restore(); });
})();
