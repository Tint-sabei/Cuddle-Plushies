"use strict";

function initMarket() {
  const old = $("#marketPlaceholder");
  if (!old) return;
  const { now, start, end } = marketDates();
  const day = 86400000;
  let text = "See you next year!";
  if (now < start) text = `Starts in ${Math.ceil((start - now) / day)} days`;
  else if (now <= end) text = `Open now, ${Math.ceil((end - now) / day)} days left`;
  const p = document.createElement("p");
  p.id = "marketStatus";
  p.className = "status";
  p.textContent = text;
  old.parentNode.insertBefore(p, old);
  old.parentNode.removeChild(old);
}

/* ---------- Contact form ---------- */
function initContact() {
  const form = $("#contactForm");
  if (!form) return;
  const f = form.elements;
  const s = session.get();
  if (s) f.fname.value = s.name;

  f.message.addEventListener("input", () => { $("#msgCount").textContent = `${f.message.value.length}/500`; });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const method = $('input[name="method"]:checked', form);
    const methodField = $("#methodField");
    methodField.classList.toggle("invalid", !method);
    $(".error", methodField).textContent = method ? "" : "Choose how we should reply.";
    const phone = f.phone.value.replace(/\s/g, "");
    const checks = [
      setError(f.fname, rules.name.re.test(f.fname.value.trim()) ? "" : rules.name.msg),
      setError(f.lname, rules.name.re.test(f.lname.value.trim()) ? "" : rules.name.msg),
      setError(f.email, rules.email.re.test(f.email.value.trim()) ? "" : rules.email.msg),
      setError(f.phone, !phone || rules.phone.re.test(phone) ? "" : rules.phone.msg),
      setError(f.subject, f.subject.value ? "" : "Choose a subject."),
      setError(f.message, f.message.value.trim().length >= 10 ? "" : "Write at least 10 characters."),
      setError(f.consent, f.consent.checked ? "" : "Please tick this box so we can reply.")
    ];
    if (checks.includes(false) || !method) {
      const bad = $(".invalid input, .invalid select, .invalid textarea", form);
      if (bad) bad.focus();
      return;
    }
    const cap = str => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
    const entry = {
      first: cap(f.fname.value.trim()), last: cap(f.lname.value.trim()),
      email: f.email.value.trim().toLowerCase(), phone: f.phone.value.trim() || "not given",
      subject: f.subject.value, reply: method.value, message: f.message.value.trim(),
      newsletter: f.newsletter.checked ? "yes" : "no", date: new Date().toLocaleString("en-GB")
    };
    const all = load("messages", []);
    all.push(entry);
    save("messages", all);
    showSummary(form, entry);
    form.reset();
    $("#msgCount").textContent = "0/500";
  });
}

function showSummary(form, entry) {
  const old = $("#summary");
  if (old) old.remove();
  const box = document.createElement("section");
  box.id = "summary";
  box.className = "panel summary";
  const h = document.createElement("h3");
  h.textContent = `Thank you, ${entry.first}!`;
  const intro = document.createElement("p");
  intro.textContent = "We received your message and will reply by " + entry.reply + ". Here is what you sent:";
  const dl = document.createElement("dl");
  Object.entries(entry).forEach(([key, value]) => {
    const dt = document.createElement("dt");
    dt.textContent = key.charAt(0).toUpperCase() + key.slice(1);
    const dd = document.createElement("dd");
    dd.textContent = value;
    dl.append(dt, dd);
  });
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "btn ghost small";
  dismiss.textContent = "Dismiss";
  dismiss.addEventListener("click", () => box.remove());
  box.append(h, intro, dl, dismiss);
  form.after(box);
  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

/* ---------- start ---------- */
initMarket();
initContact();
