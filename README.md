# Brand Stories

A responsive bilingual collection of 106 brand-name origin stories.

## Files

- `index.html` — page structure, including the floating story panel
- `styles.css` — responsive layout, enhanced card hover effects and pointer glow
- `app.js` — search, language switching, pointer interaction and story modal
- `brands.json` — the full brand catalogue, with Italian and English copy for every story and extra fact
- `translations.json` — interface translations for Italian and English

## Run locally

The site loads JSON files with `fetch`, so open it through a local web server rather than directly as a `file://` page.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Add a brand

Append a new object to the array in `brands.json`. Include the Italian fields (`name`, `category`, `origin`, `story`, `fact`, `source`, `url`, `tag`) and an `en` object containing English versions of `category`, `origin`, `story`, `fact` and `tag`. Keep the JSON commas and quotation marks valid.

The selected language is remembered in the browser. The story panel includes a short origin summary, a longer story section and an extra-fact section; both text sections are localized.
