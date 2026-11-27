"use strict";

function drawBadge(hue) {
  const c = $("#badge");
  if (!c) return;
  const ctx = c.getContext("2d"), cx = 110, cy = 110;
  ctx.clearRect(0, 0, 220, 220);
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const r = i % 2 ? 82 : 104, a = Math.PI * 2 * i / 24;
    const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, 104);
  g.addColorStop(0, `hsl(${hue}, 70%, 52%)`);
  g.addColorStop(1, `hsl(${hue}, 70%, 36%)`);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.font = "600 44px Fredoka, sans-serif";
  ctx.fillText("30%", cx, cy + 8);
  ctx.font = "600 22px Fredoka, sans-serif";
  ctx.fillText("OFF", cx, cy + 38);
}

function initPromotion() {
  const list = $("#offerList");
  if (!list) return;
  let offers = [];

  getJSON("data.json", data => {
    offers = data;
    list.replaceChildren();
    data.forEach(o => {
      const art = document.createElement("article");
      art.className = "offer panel";
      const h = document.createElement("h3");
      h.textContent = o.name;
      const p = document.createElement("p");
      p.textContent = o.description;
      art.append(h, p);
      if (o.code) {
        const code = document.createElement("p");
        code.className = "code";
        code.textContent = "Code: " + o.code;
        art.appendChild(code);
      }
      list.appendChild(art);
    });
  }, () => { list.textContent = SERVER_HINT; });

  const input = $("#couponCode");
  input.addEventListener("keyup", () => { input.value = input.value.toUpperCase(); });
  $("#couponForm").addEventListener("submit", e => {
    e.preventDefault();
    const code = input.value.trim().toUpperCase();
    if (!rules.coupon.re.test(code)) { setError(input, rules.coupon.msg); return; }
    const offer = offers.find(o => o.code === code);
    if (!offer) { setError(input, "That code is not valid."); return; }
    setError(input, "");
    cart.coupon = { code, percent: offer.percent };
    save("coupon", cart.coupon);
    cart.render();
    toast(`${offer.percent}% discount applied to your cart`);
  });

  /* canvas: click for a random colour */
  const draw = () => drawBadge(340);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw); else draw();
  $("#badge").addEventListener("click", () => drawBadge(Math.floor(Math.random() * 360)));

  /* countdown */
  const parts = { d: $("#cdD"), h: $("#cdH"), m: $("#cdM"), s: $("#cdS") };
  const tick = () => {
    const { now, end } = marketDates();
    const left = Math.max(0, end - now);
    const pad = n => String(n).padStart(2, "0");
    parts.d.textContent = pad(Math.floor(left / 86400000));
    parts.h.textContent = pad(Math.floor(left / 3600000) % 24);
    parts.m.textContent = pad(Math.floor(left / 60000) % 60);
    parts.s.textContent = pad(Math.floor(left / 1000) % 60);
  };
  tick();
  setInterval(tick, 1000);
}

/* ---------- start ---------- */
initPromotion();
