# Per-section card languages (option C) — design (2026-12-02)

## Intent

Sections ০১–০৭ all read as the same flat panel in five shades. Per visual-companion **option C — full section language** (chosen by the user: "Do C"), every card *within* a section shares one structural motif, and each section's motif differs from every other's. CSS-only; no markup, no JS.

## Approaches considered

- **A · Section accent kit** — color identity only, shapes unchanged. Rejected: too subtle for "own designs".
- **B · One signature card per section** — one loud card, quiet siblings. Rejected: user picked the stronger reading.
- **C · Full section language (chosen)** — all cards in a section share a structural motif. Risk (noted on the screen): 7 motifs competing; mitigated by keeping motifs structural/subtle and leaving already-distinct sections untouched.

## Scope

Restyled: **০১ কেন আমরা, ০২ Smartboard, ০৫ পদ্ধতি, ০৬ ভর্তি, ০৭ যোগাযোগ** (all their `.blk` cards).
Untouched: hero, stats, ০৩ fee (hang-tag + fee-list), ০৪ batch `.cl` cards, quote block, header/ticker/footer — these already have identities.

## The how (style.css only)

### ০১ → folder tabs
- `#why .blk { padding-top: 0 }`
- `#why .blk h3` becomes a tab spanning the card top: `margin: 0 -26px 14px; padding: 10px 26px; background: var(--board); border: 1px solid var(--line-2); border-bottom: 0; border-radius: var(--r) var(--r) 0 0` (board is darker than all three card bgs — ink/plain/tint — so the tab reads on every one; overrides the base dashed h3 rule, which the demo also dropped).
- Unify ০১ markers to blue per the demo: `#why .blk h3::before, #why .blk .lst li::before { background: var(--blue) }` (today ink/plain cards are yellow, tint is blue).
- Mobile (≤600px, `.blk` padding 18px): tab margins become `-18px` — add to the existing `@media (max-width: 600px)` block.

### ০২ → screen frames
- `#smart .blk::before` — inset bezel: `inset: 7px; border: 1px solid var(--line-2); border-radius: 4px` (absolute, `pointer-events: none`; sits in the 26px/18px padding band, never crosses text).
- `#smart .blk::after` — power LED: `right: 14px; bottom: 11px; width/height: 7px; border-radius: 50%; background: var(--green)` (in the bottom padding band; green = "on", the site's third accent).
- Applies to all three cards including the wide s12 — the bezel reads as a widescreen.

### ০৫ → ruled notebook
- `#method .blk` gets hairline rules: `background-image: repeating-linear-gradient(transparent 0 31px, rgba(239, 234, 221, .055) 31px 32px)` — 32px pitch ≈ the 18px/1.8 li line box. Same hard-stop technique as the body's existing rules (not a visual gradient).
- `#method .blk .lst li { border-top: 0 }` — drop the row separators so items sit on the rules instead of doubling them; bullets stay (they're the site's list language).
- h3 keeps its dashed rule (heading over ruled body = notebook). The quote block is not `.blk` — excluded automatically.

### ০৬ → paper form
- Fields go bottom-line (the section's identity is the form): `#admission .tf input, #admission .tf select { border: 0; border-bottom: 1px solid var(--line-2); border-radius: 0; background: transparent }`; focus keeps `border-bottom-color: var(--yellow)` via the existing focus rule (`border-color` hits the remaining border). Height, padding and the select's arrow gradients unchanged.
  - **Flagged deviation:** a prior session decided "form inputs keep borders" — this keeps a border (bottom) but drops sides/top, as part of the approved "carbon-copy fields" motif. Say so if you want the box back.
- Offer card echoes the field language: `.adm-offer .eyebrow` and `.adm-offer p` each get `border-bottom: 1px dashed var(--line-2); padding-bottom: 14px` (the paragraph reads as a filled form row).

### ০৭ → postcard
- `#contact .blk::before` — dashed inset frame: `inset: 8px; border: 1px dashed var(--line-2); border-radius: 6px; pointer-events: none`. Both cards. Dashed vs ০২'s solid bezel + no LED keeps the two frame motifs apart; dashed edge = stamp/address postcard.

## Non-goals

- No index.html / script.js changes; no changes to stats, ০৩, ০৪, quote, hero.
- No new colors beyond the existing palette (yellow/blue/green/panel/board/line).
- No `?v=` bump.

## Verification

Browser at 1200×800 and 390×844: tab renders flush at card top with board bg on all three ০১ cards (incl. mobile -18px margins); ০২ bezel + green LED pixel-probed (green dot present, frame inside padding); ০৫ rules visible and li border-tops gone; ০৬ inputs have bottom border only + focus yellows the line; ০৷ dashed frame present on both cards; no horizontal overflow anywhere; hero-bottom y785 invariant; `node test.js` passes.

## Open items

None.
