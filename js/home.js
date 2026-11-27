"use strict";

function initReviews() {
  const form = $("#reviewForm"), list = $("#reviewList");
  if (!form) return;
  const seed = [
    { id: 1, name: "Customer", rating: 5, text: "Amazing quality and so adorable!", date: "2025-12-01T10:00:00Z" },
    { id: 2, name: "Customer", rating: 5, text: "My kids love these plushies!", date: "2025-12-10T10:00:00Z" }
  ];
  let reviews = load("reviews", seed);
  const stars = n => "★".repeat(n) + "☆".repeat(5 - n);

  function render() {
    reviews.sort((a, b) => new Date(b.date) - new Date(a.date));
    list.replaceChildren();
    reviews.forEach(r => {
      const art = document.createElement("article");
      const quote = document.createElement("blockquote");
      quote.textContent = r.text;
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = `${r.name}, ${stars(r.rating)}, ${new Date(r.date).toLocaleDateString("en-GB")}`;
      const del = document.createElement("button");
      del.type = "button";
      del.className = "link-btn";
      del.textContent = "Delete";
      del.setAttribute("aria-label", "Delete review by " + r.name);
      del.addEventListener("click", () => {
        reviews = reviews.filter(x => x.id !== r.id);
        save("reviews", reviews);
        render();
      });
      art.append(quote, meta, del);
      list.appendChild(art);
    });
    const avg = reviews.length ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1) : "-";
    $("#avg").textContent = `Average rating: ${avg} / 5 (${reviews.length} review${reviews.length === 1 ? "" : "s"})`;
  }

  const text = form.elements.text;
  text.addEventListener("input", () => { $("#charCount").textContent = `${text.value.length}/200`; });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const rating = $('input[name="rating"]:checked', form);
    const ratingField = $("#ratingField");
    ratingField.classList.toggle("invalid", !rating);
    $(".error", ratingField).textContent = rating ? "" : "Choose a rating.";
    const ok = [
      setError(form.elements.name, rules.name.re.test(form.elements.name.value.trim()) ? "" : rules.name.msg),
      setError(text, text.value.trim().length >= 10 ? "" : "Write at least 10 characters.")
    ];
    if (ok.includes(false) || !rating) return;
    reviews.push({ id: Date.now(), name: form.elements.name.value.trim(), rating: Number(rating.value), text: text.value.trim(), date: new Date().toISOString() });
    save("reviews", reviews);
    render();
    form.reset();
    $("#charCount").textContent = "0/200";
    toast("Thanks for your review!");
  });
  render();
}

/* ---------- start ---------- */
initReviews();
