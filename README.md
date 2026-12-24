# Tint

A palette from one colour, with the contrast maths done for you. Save a palette to the database and share it with a link.

Live: https://tint.saiff.cyou

## What it does

- Pick a base colour, then choose a harmony: analogous, complementary, triadic or monochrome. You get five colours, each with its hex, one click to copy.
- **Contrast checker**: choose any two colours from the palette and see the WCAG ratio with a verdict (AAA, AA, AA large only, fails AA). The sample line is drawn in the real pair, so you see it as well as read it.
- **Save** writes the palette to Cloudflare D1 and returns a short share code; the link `/p/<code>` shows the palette read-only.
- English and Arabic (full RTL).

## Data

One real table in Cloudflare D1, created on first request:

```
palettes(id, owner, share_code UNIQUE, name, colours, created_at)
```

`colours` is the palette as a JSON array. `owner` is a device key kept in `localStorage`, so saved palettes come back on the same browser without an account, and the share code is the only thing the public page reads.

API (edge routes): `GET /api/palettes`, `POST /api/palettes`, `GET /api/share/:code`.

## Design plan

- **Type**: Archivo (variable, weight 800) for the wordmark and headings, IBM Plex Mono for every hex and number, IBM Plex Sans Arabic for Arabic. The mono is not decoration: the numbers are the content.
- **Palette**: white paper, ink `#111111`, muted `#6B6B6B`, and 1.5px black rules. No greys for structure and no shadows; the only colour on the page is the palette itself, which is the point of a colour tool.
- **Order**: wordmark, then the five swatches full width, then three ruled panels (base and harmony, contrast, save), then the saved palettes.
- **The moment**: the swatch strip. It is the first thing on the page and it changes as you drag the colour input, so the tool answers before you read anything.

Deliberately no animation library: colour changes should land instantly, not ease in. Hover and focus transitions are 140ms.

## Stack

Next.js (App Router) + React + TypeScript, built for Cloudflare Pages with `@cloudflare/next-on-pages`, Cloudflare D1 for storage, Tailwind CSS v4. No paid services.

## Run it locally

```bash
npm install
npm run dev
```

The D1 binding for local work:

```toml
[[d1_databases]]
binding = "DB"
database_name = "tint"
database_id = "<your-id>"
```

Build and deploy:

```bash
npm run pages:build
npx wrangler pages deploy .vercel/output/static --project-name=tint
```

## Contributing

Pull requests only; `main` is protected. See `CONTRIBUTING.md`.

## License

MIT, copyright Saif Fikry. See `LICENSE`.
