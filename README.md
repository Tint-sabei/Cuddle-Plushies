# Cuddle Plushies

A small multi-page website for a handmade crochet plushie shop, built with plain HTML, CSS and JavaScript.

## Preview

<table>
  <tr>
    <td align="center"><img src="docs/home.png" width="220" alt="Home page"><br><sub>Home</sub></td>
    <td align="center"><img src="docs/collection.png" width="220" alt="Collection page"><br><sub>Collection</sub></td>
    <td align="center"><img src="docs/promotion.png" width="220" alt="Promotion page"><br><sub>Promotion</sub></td>
    <td align="center"><img src="docs/contact.png" width="220" alt="Contact page"><br><sub>Contact</sub></td>
  </tr>
</table>


## Pages

| Page | What it does |
| --- | --- |
| `Home.html` | Hero, new arrivals, Christmas feature, customer reviews |
| `Collection.html` | Product catalog with search, colour, price, stock filters and sorting |
| `Promotion.html` | Sale countdown, offers, coupon code, canvas badge, price tables |
| `Contact.html` | Shop locations, validated contact form, Christmas market info |
| `Login.html` | Login form (demo account: `demo` / `demo123`) |

## Project structure

```
Home.html  Collection.html  Promotion.html  Contact.html  Login.html
products.json   data.json   users.json
css/   base.css (shared) + one file per page
js/    common.js (shared) + one file per page
images/  
```

Every page loads `css/base.css` and `js/common.js`, followed by its own CSS and JS file (for example `css/home.css` and `js/home.js`).

## Features

- Shopping cart saved in `localStorage`, with quantity, coupon code and checkout
- Login session stored in `sessionStorage`
- Product, offer and user data loaded from JSON files with Ajax
- Form validation with regular expressions
- Responsive layout with a CSS-only dropdown menu

## Running locally

The pages load JSON files, which browsers block on `file://`. Use a local server, for example the **Live Server** extension in VS Code, or:

```
python -m http.server
```

Then open `http://localhost:8000/Home.html`.
