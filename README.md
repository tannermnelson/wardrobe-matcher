# Wardrobe Matcher

A web app that puts outfits together from your own clothes and suggests what to buy next. It is plain HTML, CSS and JavaScript with no build step, so it can be hosted on GitHub Pages like Macro Hub.

## Run it

`npm start`, then open http://localhost:8080. Opening `index.html` straight from a folder won't work, because browsers block JavaScript modules there. `npm test` checks the matching rules.

## Where things are

| Path | What it does |
|---|---|
| `js/data/catalog.js` | Every garment type, color, texture, pattern, occasion and weather. Add a row to add a choice |
| `js/data/sample.js` | The sample closet |
| `js/data/shopping.js` | Pieces the Shop tab can recommend |
| `js/engine/score.js` | Rates one outfit and explains why |
| `js/engine/suggest.js` | Finds the best outfits, and the best single swap |
| `js/engine/shop.js` | Finds which new piece helps the most |
| `js/views/` | One file per screen |
| `js/item-form.js` | The add and edit window |
| `js/garments.js` | Drawings used until a piece has a photo |
| `js/store.js`, `js/photos.js`, `js/backup.js` | Saving, photos and backup files |
| `js/ai.js` | Where Claude plugs in. Off until it has an address |

## Where data is kept

Only in the browser. Details are in `localStorage` under keys starting with `wardrobe:`, and photos are in IndexedDB, which has room for them. Nothing syncs between devices. The backup file is the way to move or protect it.

## How outfits are rated

Color counts for 38%, occasion 30%, texture 20% and weather 12%. The wrong clothes for the occasion, or clashing colors, cap the rating however good the rest is. The weights are at the top of `js/engine/score.js`.

## Not built yet

- The server that lets Claude read a photo. `js/ai.js` describes what it should send back. Macro Hub's `server` folder is a good starting point.
- Cutting clothes out of their photo background.
- Dresses, jumpsuits and other one-piece outfits.
