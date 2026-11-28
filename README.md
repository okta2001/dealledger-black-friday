# DealLedger — Black Friday deals, checked and graded

[![make.fun](https://img.shields.io/badge/make.fun-black--friday--deal--finder--01-blue)](https://make.fun/c/black-friday-deal-finder-01)

Entry for make.fun competition `black-friday-deal-finder-01`, built by
@nuell-11.

## What it is

DealLedger is a static, offline Black Friday deal board with one rule: every
price on it was actually read somewhere first. Each of the 33 deals was read
on 28 November 2026 from a named published source — The Shortcut's Black
Friday roundup, Benzinga, PC Guide's live deals page, 9to5Toys' Best Buy
event coverage, and Yahoo Shopping — and each deal card says which source,
and when it was checked.

Every deal also carries a verdict, graded from the evidence in its source:

- **New low** — the source calls it the lowest price yet, or an all-time low.
- **Strong** — a deep cut (roughly half off or better) with no sign it has
  been cheaper.
- **Fair** — a real discount, but a routine one.
- **Seen cheaper** — the source itself notes the product has dropped lower
  before, so the "deal" is partly theatre.

## Features

- Search across products, brands and stores.
- Filters: category chips, store, minimum discount, verdict grade.
- Four sort orders (biggest % off, biggest $ saved, price low/high).
- A detail page per deal (`#/deal/<id>`) with the full evidence ledger —
  price read, usual price, source, check date — and the same product's price
  at other stores when another checked deal matches.
- A "How we grade a deal" page explaining the verdict rules.
- Works fully offline: all deals are data in `app/data.js`, no build step,
  no network calls.

## Layout

- `app/` — the site (index.html, style.css, views.js, main.js, data.js).
- `main.ts` — the make.fun dossier writer (kept from the competition kit).
- `screenshots/` — the three dossier views listed in `shots.json`.

## License

MIT — see `LICENSE`.
