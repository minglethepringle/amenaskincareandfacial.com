# Amena Skincare & Facial — website

Static site (HTML/CSS/vanilla JS, no build dependencies). Pages live at the same
paths as the old WordPress site (`/services/`, `/products/`, `/about/`, `/gallery/`,
`/testimonials/`, `/contact/`, `/book/`), so existing links keep working.

## Structure
- `index.html`, `*/index.html` — pages
- `_partials/` — shared `<head>` tags, header and footer
- `assets/css/styles.css` — theme. Colors come from the logo (red #c8190b, peach #f8b868, grey #687068) and are CSS variables at the top. Fonts: Gilda Display + Albert Sans.
- `assets/js/main.js` — sticky header, mobile menu, scroll reveals, gallery lightbox
- `tools/build.mjs` — copies the partials into every page

## Editing the header/footer
Edit the file in `_partials/`, then run:

    node tools/build.mjs

## Local preview

    npx serve .

## Deploying
Any static host works (Cloudflare Pages, Netlify, GitHub Pages). Point the
domain at the host once ready; online booking is embedded from Schedulista on `/book/`.
