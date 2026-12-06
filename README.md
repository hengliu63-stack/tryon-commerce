# Try-On Commerce

See it on you before you buy — virtual try-on for small fashion sellers.
Built for **HackTheFashion Global'26** (Devpost), track: **Try-On Commerce**.
Powered by the [Clothsy AI](https://clothsyai.fabricvton.com/docs/api/) virtual try-on API.

## The problem

Online shoppers can't tell how a piece will look on them, so small fashion
sellers eat the cost of returns and lose sales to hesitation. Big retailers
have try-on; a one-person shop doesn't.

## What it does

1. The shopper opens the seller's product page and uploads (or pastes a link
   to) their photo.
2. They pick a garment from the seller's catalogue.
3. The app calls the Clothsy AI try-on API and shows a realistic photo of
   that shopper wearing that garment — in about 19 seconds.
4. A credits indicator shows the seller's remaining try-on balance, so the
   seller always knows what a demo costs.

Verified live: black leather jacket and sweater try-ons both returned
`success` end-to-end (async create + poll, ~19 s each), results inspected
visually — see `screenshots/`.

## How to run

```bash
npm install
CLOTHSY_API_KEY=your_key_here node server.mjs
# open http://127.0.0.1:18731/
```

- Node 18+ only; no other dependencies besides `clothsy-ai`.
- The API key comes from the `CLOTHSY_API_KEY` environment variable only.
  Never put a key in code, in a browser file, or in this repo.
- The server proxies try-on requests so the key never reaches the browser.

## Endpoints

- `GET /` — product page
- `GET /api/credits` — remaining Clothsy try-on credits
- `POST /api/tryon` — `{ personUrl, garmentUrl, title? }` → `{ id, status, resultUrl, ms }`

## Screenshots

- `screenshots/tryon-leather-jacket.jpg` — shopper + black leather jacket
- `screenshots/tryon-sweater.jpg` — shopper + sweater

Demo photos use a stock portrait (Unsplash) and catalogue garment photos;
no photo of a real customer is used. Try-ons are only run on photos of
people who have given consent; no images of minors.

## Value

- For shoppers: buy with the confidence of a fitting room.
- For small sellers: fewer returns, more conversions, no photo studio —
  one catalogue photo per garment is enough.
- For the planet: fewer shipped-and-returned parcels.

## License

MIT
