# Kolobok

Демонстрационный магазин детской литературы. React + TypeScript + Vite, GSAP для анимации.

## Typography (owner rule)

Every text on the site goes through SBOL Typograph JS (`vendor/sbol-typograph/`), including new and edited texts.

- visible text and content objects: `tg()` / `tp()` from `src/lib/tg.ts` (all UI copy lives in `src/content/copy.ts`, all book data in `src/data`);
- document title, meta tags: `typographPlain()` from `src/lib/typograph.ts`;
- never edit `vendor/sbol-typograph/typograph-core.mjs` by hand: regenerate with `npm run typograph`.

The upstream repository publishes no licence file. Ask the author before the site is published publicly.

## Data

Books, prices and stock status are demo data (`src/data/books.ts`). Covers are generated placeholders, not official covers. Do not add invented reviews, discounts, ISBN or publisher data.

## Images

Originals are in `raw/`. `node tools/prep-images.mjs` rebuilds `src/assets/img/` (illustrations, logo parts, ring cut-out).
