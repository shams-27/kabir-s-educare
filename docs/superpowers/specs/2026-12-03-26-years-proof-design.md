# Design: 26-years proof lockup in hero (short)

**Date:** 2026-12-03 · **Status:** approved & built (2026-12-03) · **Size:** small change

## Intent

"শিক্ষকতায় ২৬ বছরের অভিজ্ঞতা" is the strongest trust signal on the page (26 years of teaching experience) but currently renders as a thin-bordered 1rem pill above the headline — easy to miss. The user wants it advertised loudly on first screen.

## Approaches considered

- **A · Big-number hero lockup** *(chosen)* — replace the pill with a giant yellow ২৬ + label, poster-style, as the first element above the h1. Typographic, not a card (cards/stats were rejected earlier for looking boxy). Cost: ~40px of hero vertical space; the vh-aware h1 clamp absorbs it.
- **B · Filled badge + ticker repetition** — louder pill plus a ticker entry. Repetition over size; hero moment stays modest. Not chosen alone; can be added later.
- **C · Weave into the headline** — impossible to miss but dilutes the punchy h1 and lengthens the visual hook. Rejected.

## Design (approach A)

- **index.html** — replace `<span class="badge">শিক্ষকতায় ২৬ বছরের অভিজ্ঞতা</span>` (line 74, first child of `.hero-copy`) with a lockup:
  - small eyebrow line: `শিক্ষকতায়`
  - giant number: `<b data-n="26">০</b>` — reuses the existing count-up observer in `script.js` (line 99, already live and reduced-motion aware) for free
  - label beside the number: `বছরের অভিজ্ঞতা`
- **style.css** — swap `.badge` rules for `.proof` rules:
  - `.proof` flex row, `align-items: center`, `gap`, `align-self: flex-start` (keeps the left rag)
  - `.proof b` `font: 800 clamp(3.4rem, 6vw, 4.6rem)/1 var(--f-body); color: var(--yellow)`
  - `.proof .pl` (eyebrow + label) small/medium chalk text, stacked
  - remove the now-dead `.badge` rules (line 77 and the mobile override line 311) — `.badge` has no other users
- **Not touched:** `<head>` meta/OG title, h1 copy, glance list item `২৬ বছরের শিক্ষকতার অভিজ্ঞতা` (kept — in-hero repetition is a plus), ticker.
- **Call (mine):** number renders exactly `২৬`, no "+" — the "+" would inflate the stated claim.

## Verify

Desktop 1200×800 and mobile 390×844: lockup above h1, count-up runs to ২৬, hero fits viewport (no overflow, hero bottom ≤ viewport), no horizontal overflow, zero console errors, `node test.js` 9/9. Screenshots cleaned afterward.

## Non-goals

Ticker entry (B), headline rewrite (C), any new stats/card section in the hero.
