# Brand Stories

A responsive bilingual collection of 117 brand-name origin stories.

## Files

- `index.html` — page structure and floating story panel
- `styles.css` — responsive layout, card styling, hover effects and pointer glow
- `app.js` — search, language switching and story modal
- `brands.json` — the brand catalogue with Italian and English copy
- `translations.json` — interface translations for Italian and English

## Run locally

The site loads JSON files with `fetch`, so use a local web server rather than opening the page directly as `file://`.

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Add a brand

Append an object to the array in `brands.json`. Required fields are `name`, `category`, `origin`, `story`, `tag`, `year`, and an `en` object containing English versions of the text fields. `fact` and `url` are optional: omit `fact` when there is no useful extra detail, and omit `url` when there is no reliable source link to share.

The URL is shown only when it is a valid HTTP(S) link. The catalogue currently contains 117 brands.
