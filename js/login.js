"use strict";

function initLogin() {
  const form = $("#loginForm");
  if (!form) return;
  let users = [];
  getJSON("users.json", data => { users = data; }, () => { $("#loginMsg").textContent = SERVER_HINT; });

  const view = () => {
    const s = session.get();
    form.hidden = Boolean(s);
    $("#loggedIn").hidden = !s;
    if (s) $("#whoami").textContent = s.name;
  };
  session.onChange = view;
  view();

  $("#showPw").addEventListener("change", e => {
    form.elements.password.type = e.currentTarget.checked ? "text" : "password";
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = form.elements.username.value.trim().toLowerCase();
    const pw = form.elements.password.value;
    const ok = [
      setError(form.elements.username, name ? "" : "Enter your username."),
      setError(form.elements.password, pw ? "" : "Enter your password.")
    ];
    if (ok.includes(false)) return;
    const user = users.find(u => u.username === name && u.password === pw);
    if (!user) {
      $("#loginMsg").textContent = users.length ? "Wrong username or password." : SERVER_HINT;
      return;
    }
    $("#loginMsg").textContent = "";
    session.set(user);
    renderAccount();
    toast(`Welcome back, ${user.name}!`);
    const next = new URLSearchParams(location.search).get("next") || "";
    setTimeout(() => { location.href = /^[\w-]+\.html$/.test(next) ? next : "Home.html"; }, 900);
  });
}

/* ---------- start ---------- */
initLogin();
