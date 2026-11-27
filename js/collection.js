"use strict";

/* ---------- quick view ---------- */
function closeQuickView() {
  const old = $("#quick");
  if (old) old.remove();
}
function openQuickView(e) {
  const card = e.currentTarget;                         
  closeQuickView();
  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.id = "quick";
  const modal = document.createElement("div");
  modal.className = "modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", card.dataset.name);
  const img = document.createElement("img");
  img.src = $("img", card).src;
  img.alt = $("img", card).alt;
  const body = document.createElement("div");
  body.className = "body";
  const title = document.createElement("h2");
  title.textContent = card.dataset.name;
  const info = document.createElement("p");
  info.textContent = `${card.dataset.colour} crochet plushie, handmade from soft yarn. ${money(card.dataset.price)}.`;
  const add = document.createElement("button");
  add.type = "button";
  add.className = "btn";
  add.textContent = "Add to cart";
  add.addEventListener("click", () => { cart.add(productFromCard(card)); closeQuickView(); });
  const close = document.createElement("button");
  close.type = "button";
  close.className = "btn ghost";
  close.textContent = "Close";
  close.addEventListener("click", closeQuickView);
  body.append(title, info, add, close);
  modal.append(img, body);
  overlay.appendChild(modal);
  overlay.addEventListener("click", ev => {
    if (ev.target === overlay) closeQuickView();        
  });
  document.body.appendChild(overlay);
  close.focus();
}

/* ---------- Collection ---------- */
function initCatalog() {
  const grid = $("#productGrid");
  if (!grid) return;
  let products = [];

  const updateCols = () => {                            
    const info = $("#colInfo");
    if (!$(".card", grid)) { info.textContent = ""; return; }
    const n = getComputedStyle(grid).gridTemplateColumns.split(" ").length;
    info.textContent = `Showing ${n} column${n === 1 ? "" : "s"}`;
  };

  function render(list) {
    grid.replaceChildren();
    $("#resultCount").textContent = `${list.length} of ${products.length} plushies`;
    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No plushies match these filters. Try clearing the search or raising the price.";
      grid.appendChild(empty);
    }
    list.forEach(p => {
      const card = document.createElement("article");
      card.className = "card";
      card.dataset.id = p.id;
      card.dataset.name = p.name;
      card.dataset.price = p.price;
      card.dataset.colour = p.colour;
      if (p.isNew) card.setAttribute("data-new", "");
      card.innerHTML =
        `<img src="${p.image}" alt="${p.alt}">` +
        `<div class="card-body"><h3>${p.name}</h3>` +
        `<p class="price">${money(p.price)}</p>` +
        `<p class="stock ${p.inStock ? "in" : "out"}">${p.inStock ? "In stock" : "Out of stock"}</p>` +
        `<div class="card-actions"><label>Qty <input type="number" class="qty" min="1" max="9" value="1"></label>` +
        `<button type="button" class="btn small" data-add${p.inStock ? "" : " disabled"}>Add to cart</button></div></div>`;
      card.addEventListener("click", openQuickView);
      $(".card-actions", card).addEventListener("click", e => e.stopPropagation());
      $("[data-add]", card).addEventListener("click", onAdd);
      grid.appendChild(card);
    });
    updateCols();
  }

  function apply() {
    const q = $("#q").value.trim().toLowerCase();
    const colour = $("#colour").value;
    const max = Number($("#maxPrice").value);
    const stockOnly = $("#inStock").checked;
    const sort = $('input[name="sort"]:checked').value;
    $("#maxPriceOut").textContent = money(max);
    const list = products
      .filter(p => p.name.toLowerCase().includes(q))
      .filter(p => colour === "all" || p.colour === colour)
      .filter(p => p.price <= max)
      .filter(p => !stockOnly || p.inStock);
    list.sort(sort === "price-low" ? (a, b) => a.price - b.price
            : sort === "price-high" ? (a, b) => b.price - a.price
            : (a, b) => a.name.localeCompare(b.name));
    render(list);
  }

  getJSON("products.json", data => {
    products = data;
    apply();
  }, () => { $("#resultCount").textContent = SERVER_HINT; });

  $("#q").addEventListener("keyup", apply);             
  $("#colour").addEventListener("change", apply);
  $("#maxPrice").addEventListener("input", apply);
  $("#inStock").addEventListener("change", apply);
  $$('input[name="sort"]').forEach(r => r.addEventListener("change", apply));
  $("#filters").addEventListener("submit", e => e.preventDefault());

  $("#gridSize").addEventListener("input", e => {
    grid.style.setProperty("--min", e.currentTarget.value + "px");
    updateCols();
  });
  window.addEventListener("resize", updateCols);

  /* mouse events on the whole grid */
  const hint = $("#hoverInfo");
  grid.addEventListener("mouseover", e => {
    const card = e.target.closest(".card");
    hint.textContent = card ? card.dataset.name : "";
  });
  grid.addEventListener("mouseout", () => { hint.textContent = ""; });

  /* random change of properties */
  $("#surprise").addEventListener("click", () => {
    const cards = $$(".card", grid);
    if (!cards.length) return;
    $$(".card.picked", grid).forEach(c => { c.classList.remove("picked"); c.style.borderColor = ""; });
    const pick = cards[Math.floor(Math.random() * cards.length)];
    pick.classList.add("picked");
    pick.style.borderColor = `hsl(${Math.floor(Math.random() * 360)}, 70%, 45%)`;
    pick.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* ---------- start ---------- */
document.addEventListener("keydown", e => {            
  if (e.key === "Escape") closeQuickView();
});
initCatalog();
