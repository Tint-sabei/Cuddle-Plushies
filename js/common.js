"use strict";

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const money = n => "$" + Number(n).toFixed(2);
const currentPage = () => location.pathname.split("/").pop() || "Home.html";
const SERVER_HINT = "Could not load data. Open the site through a local server (for example VS Code Live Server), because browsers block JSON requests from file://.";

function load(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (e) { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* storage full or blocked */ }
}

/* read a JSON file */
function getJSON(url, onOk, onFail) {
  const xhr = new XMLHttpRequest();
  xhr.onreadystatechange = function () {
    if (this.readyState !== 4) return;
    if (this.status === 200) {
      try { onOk(JSON.parse(this.responseText)); } catch (e) { onFail(); }
    } else { onFail(); }
  };
  xhr.open("GET", url, true);
  xhr.send();
}

/* validation */
const rules = {
  name:   { re: /^[A-Za-zÀ-ž][A-Za-zÀ-ž' -]{1,29}$/, msg: "Use 2 to 30 letters (spaces, ' and - are allowed)." },
  email:  { re: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,     msg: "Enter a valid email, like name@example.com." },
  phone:  { re: /^(\+?\d{1,3})?\d{9,10}$/,           msg: "Enter 9 to 10 digits, optionally with a country code." },
  coupon: { re: /^[A-Z]{3}\d{2}$/,                   msg: "Codes have 3 letters and 2 digits, like CAT30." }
};

function setError(input, message) {
  const field = input.closest(".field");
  if (field) {
    field.classList.toggle("invalid", Boolean(message));
    const err = $(".error", field);
    if (err) err.textContent = message || "";
  }
  input.setAttribute("aria-invalid", String(Boolean(message)));
  return !message;
}

/* ---------- toast (setTimeout) ---------- */
function toast(message) {
  let box = $("#toast");
  if (!box) {
    box = document.createElement("div");
    box.id = "toast";
    box.setAttribute("role", "status");
    document.body.appendChild(box);
  }
  box.textContent = message;
  box.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => box.classList.remove("show"), 2800);
}

/* ---------- login / logout (sessionStorage + users.json) ---------- */
const session = {
  get() { try { return JSON.parse(sessionStorage.getItem("session")); } catch (e) { return null; } },
  set(user) { sessionStorage.setItem("session", JSON.stringify({ username: user.username, name: user.name, at: new Date().toISOString() })); },
  clear() { sessionStorage.removeItem("session"); },
  onChange() {}                                          
};

function renderAccount() {
  const box = $("#account");
  if (!box) return;
  box.replaceChildren();
  const s = session.get();
  if (s) {
    const hi = document.createElement("span");
    hi.textContent = "Hi, " + s.name;
    const out = document.createElement("button");
    out.type = "button";
    out.className = "btn ghost small";
    out.textContent = "Log out";
    out.addEventListener("click", () => {
      session.clear();
      renderAccount();
      session.onChange();
      toast("You have been logged out");
    });
    box.append(hi, out);
  } else {
    const link = document.createElement("a");
    link.href = "Login.html";
    link.className = "btn ghost small";
    link.textContent = "Log in";
    box.appendChild(link);
  }
}

/* ---------- cart (localStorage collection) ---------- */
const cart = {
  items: load("cart", []),
  coupon: load("coupon", null),
  save() { save("cart", this.items); this.render(); },
  add(product, qty = 1) {
    const found = this.items.find(i => i.id === product.id);
    if (found) found.qty += qty; else this.items.push({ ...product, qty });
    this.save();
    toast(`${qty} × ${product.name} added to cart`);
  },
  remove(id) { this.items = this.items.filter(i => i.id !== id); this.save(); },
  totals() {
    const sub = this.items.reduce((sum, i) => sum + i.price * i.qty, 0);
    const disc = this.coupon ? Math.round(sub * this.coupon.percent) / 100 : 0;
    return { sub, disc, total: sub - disc };
  },
  render() {
    const list = $("#cartList");
    if (!list) return;
    list.replaceChildren();
    if (!this.items.length) {
      const li = document.createElement("li");
      li.className = "empty";
      li.textContent = "Your cart is empty.";
      list.appendChild(li);
    }
    this.items.forEach(item => {
      const li = document.createElement("li");
      const info = document.createElement("span");
      info.textContent = `${item.qty} × ${item.name}`;
      const price = document.createElement("strong");
      price.textContent = money(item.price * item.qty);
      const del = document.createElement("button");
      del.type = "button";
      del.className = "link-btn";
      del.textContent = "Remove";
      del.setAttribute("aria-label", "Remove " + item.name);
      del.addEventListener("click", () => this.remove(item.id));
      li.append(info, price, del);
      list.appendChild(li);
    });
    const t = this.totals();
    $("#cartSub").textContent = money(t.sub);
    $("#cartDiscRow").hidden = !this.coupon;
    if (this.coupon) $("#cartDisc").textContent = `-${money(t.disc)} (${this.coupon.code})`;
    $("#cartTotal").textContent = money(t.total);
    $("#cartCount").textContent = this.items.reduce((n, i) => n + i.qty, 0);
  },
  checkout() {
    if (!this.items.length) { toast("Your cart is empty"); return; }
    if (!session.get()) {
      toast("Please log in to check out");
      setTimeout(() => { location.href = "Login.html?next=" + currentPage(); }, 1500);
      return;
    }
    const orderId = "CC-" + String(Math.floor(Math.random() * 100000)).padStart(5, "0");
    const orders = load("orders", []);
    orders.push({ id: orderId, user: session.get().username, items: this.items, total: this.totals().total, date: new Date().toISOString() });
    save("orders", orders);
    this.items = [];
    this.coupon = null;
    save("coupon", null);
    this.save();
    toast(`Order ${orderId} placed. Thank you!`);
  }
};

function initCart() {
  const panel = $("#cart"), toggle = $("#cartToggle");
  if (!panel || !toggle) return;
  cart.render();
  const setOpen = open => {
    panel.classList.toggle("open", open);
    panel.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
  };
  toggle.addEventListener("click", () => setOpen(!panel.classList.contains("open")));
  $("#cartClose").addEventListener("click", () => setOpen(false));
  $("#checkout").addEventListener("click", () => cart.checkout());
  $("#clearCart").addEventListener("click", () => { cart.items = []; cart.coupon = null; save("coupon", null); cart.save(); });
  document.addEventListener("keydown", e => {            
    if (e.key === "Escape") setOpen(false);
  });
}

/* ---------- add-to-cart buttons ---------- */
function productFromCard(card) {
  return { id: card.dataset.id, name: card.dataset.name, price: Number(card.dataset.price) };
}
function onAdd(e) {
  const btn = e.currentTarget;                          
  const card = btn.closest("[data-id]");
  const qtyInput = $(".qty", card);
  const qty = qtyInput ? Math.max(1, Math.min(9, parseInt(qtyInput.value, 10) || 1)) : 1;
  cart.add(productFromCard(card), qty);
  btn.classList.add("added");
  btn.textContent = "Added";
  setTimeout(() => { btn.classList.remove("added"); btn.textContent = "Add to cart"; }, 1200);
}

/* ---------- Christmas market dates ---------- */
function marketDates() {
  const now = new Date();
  const year = now.getFullYear();
  return { now, start: new Date(year, 10, 28), end: new Date(year, 11, 8, 23, 59, 59) };
}

/* ---------- small shared pieces ---------- */
function highlightNav() {
  const page = currentPage();
  $$(".menu > li > a").forEach(a => {
    if (a.getAttribute("href") === page) {
      a.classList.add("current");
      a.setAttribute("aria-current", "page");
    }
  });
}

/* ---------- start ---------- */
(function init() {
  highlightNav();
  renderAccount();
  initCart();
  $$("[data-add]").forEach(b => b.addEventListener("click", onAdd));
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();
})();
