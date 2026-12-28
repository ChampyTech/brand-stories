# Brand Stories

A bilingual web collection exploring the origins, stories, and curiosities behind famous brand names. Brand Stories lets visitors browse and search through a curated directory of well-known brands, switch between **English (`EN`)** and **Italian (`IT`)**, and open a detailed story view for any selected brand.

## Project Structure

```text
.
├── index.html          # Page markup, SVG refraction filter, and story modal
├── styles.css          # Styling, glass effects, responsive layout, and animations
├── app.js              # Data loading, search, localization, and modal transitions
├── brands.json         # Brand entries and localized content
└── translations.json   # UI strings for English and Italian
```

## Running Locally

Because `app.js` loads `brands.json` and `translations.json` via `fetch()`, open the project through a local HTTP server rather than `file://`:

```bash
# Using Python 3
python3 -m http.server 8080
```

Then visit `http://localhost:8080` in your browser.

## Author

Created by [ChampyTech](https://github.com/ChampyTech).