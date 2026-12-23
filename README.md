# Text Cleaner

Tidies pasted text: spaces, line breaks, capitals, quotes, lists, and find and replace.

Live at **[raiwet.ca/text-cleaner](https://raiwet.ca/text-cleaner/)**, served by GitHub Pages from `docs/`.

## Files

| File | What it is |
| --- | --- |
| `docs/index.html` | The page |
| `docs/assets/css/style.css` | This tool's own styles |
| `docs/assets/js/clean.js` | What each button does |
| `docs/assets/js/app.js` | The page itself |
| `docs/assets/svg/icon.svg`, `docs/assets/png/icon.png` | Its icon (the PNG is for home screens) |

## Tests

The tests check that it opens without errors, can be installed, works offline, opens its Guide, and does its job. They run on GitHub after every push.

To run them on your own computer (needs Node):

```
cd tests
git clone https://github.com/raiwet/raiwet.github.io .site
npm ci
npx playwright install chromium
npx playwright test
```

## Shared files

It also loads files shared by all the tools from the main site (raiwet.github.io), by
dated release. This one uses **2026-12-23**:

- `/assets/css/projects/2026-12-23/tool.css` and `scroll.css`: the base look and scroll bars
- `/assets/js/projects/2026-12-23/look.js`: the site's look when opened from raiwet.ca
- `/assets/css/projects/2026-12-23/popup.css` and `/assets/js/projects/2026-12-23/popup.js`: the Guide pop-up

To move it to a newer release, change `2026-12-23` in `docs/index.html` and check the
tool still looks and works right. Details are in the main site's
`docs/assets/js/projects/README.md`.

Your data is saved in the browser on raiwet.ca, so it isn't affected by which repo
serves the page.
