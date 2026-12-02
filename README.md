# E-Portfolio (HCI Assignment 1)

Static site: HTML, CSS, vanilla JavaScript. No build step.
Live: https://azimazizul.github.io/eportfolio/

## Files

| Path | What it is |
|---|---|
| `index.html` | Home, with a shuffle photo deck |
| `about.html` | About me and contact details |
| `academic.html` | Education timeline, certificate galleries, certifications |
| `works.html` | Project cards, category filter, project detail popups |
| `qualities.html` | Interview chat (pick a question, get a real example) and skills |
| `contact.html` | Contact form with live validation, sent to my email through Web3Forms |
| `css/style.css` | One shared stylesheet. Colours and fonts are variables at the top |
| `js/main.js` | Shared interactions (menu, dialogs, filter, form) |
| `images/` | Photos, project screenshots and redacted certificate scans |
| `cv/cv.pdf` | Resume (PDF) |

## Run it

Opening `index.html` directly works. For a local server:

```
python -m http.server 5500
```

Then open http://localhost:5500

## Cache busting

GitHub Pages caches files for 10 minutes. When `css/style.css` or `js/main.js` changes,
bump the `?v=N` on their links in all 6 HTML files.

## Swap the palette

Edit the five `--c-*` values at the top of `css/style.css`, then re-check text contrast (WCAG AA 4.5:1).
Current palette: Coolors "Refreshing Summer Fun", https://coolors.co/palette/8ecae6-219ebc-023047-ffb703-fb8500
