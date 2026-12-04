# Decorative-element alignment — design (2026-12-03)

> Status: **awaiting approval** (user picked approach A in conversation; doc written for sign-off).

## Intent

Every decorative marker (list dots, contact SVG icons, the price-tag punch hole) must sit
vertically centered on the text it is associated with. Measured each marker's box center
against its text's first-line center in the browser at 1200×800 and 390×844.

## Findings (measured deltas, marker − text center)

| Element | Desktop | Mobile | Verdict |
|---|---|---|---|
| `.lst li::before` dots (all lists) | **+2.6px** | **+2.7px** | fix |
| `.contact p .ic` (pin + phone lines) | **+2.7px** | **+2.5px** | fix |
| Fee-stub punch hole vs `মাসিক বেতন` label | **−121.8px** | — | fix (approach A) |
| Ticker ◆ diamonds | +0.3px | — | fine (sub-pixel) |
| Glance number/✓ badges | −0.5px | — | fine |
| `.btn` / `.fab` / menu SVG icons | 0–0.2px | — | fine (already flex/grid-centered) |
| `.blk h3::before` diamonds | +0.9px | — | fine (flex-centered; residual is Bengali ink-box asymmetry in the measurement, not layout) |

## Approaches

**Dots & contact icons** — pure math, one sensible way: the dot is 7px and the icon 1.2em
tall inside a line-height-1.8 box, so the current fixed `margin-top` values overshoot by
half the (line-box − element) gap. Exact `em` formulas track font-size at every breakpoint
(18px → 17px at ≤480). No alternatives worth taking.

**Punch hole vs label** (the price tag):

- **A (chosen)** — move the hole from `.fee-stub::after` onto `.fs-label::before`, centered
  on the label (`top: 50%; translate: 0 -50%`). The row reads `○ মাসিক বেতন` at any card
  height; content stays vertically centered against the fee list (today's layout).
- **B (rejected)** — top-align the tag's content so the label reaches the fixed top-left
  hole. Trade-off: ~180px of empty panel below the content in the stretched 488px card,
  and the tag text stops being centered against the list.

## The how (style.css only — no markup, no JS)

1. **`.lst li::before` (line 148)** — `margin-top: .85em` → `margin-top: calc(.9em - 3.5px)`
   (half line-box = .9em, minus half dot = 3.5px). Exact at 18px and 17px body sizes.
   Multi-line items keep first-line alignment (flex-start unchanged).
2. **`.contact p .ic` (line 218)** — `margin-top: .45em` → `margin-top: .3em`
   (half line-box .9em − half icon .6em). Covers the address pin and phone lines; button
   icons already measure 0.
3. **Punch hole (line 161)** — delete `.fee-stub::after`; add `.fs-label { position: relative }`
   and `.fs-label::before` with the same hole styling (`width/height 22px; border-radius 50%;
   background: var(--board); box-shadow: inset 0 1px 3px rgba(0,0,0,.5)`), at
   `left: -36px; top: 50%; translate: 0 -50%`.
   - `-36px` = label left (card 56) − hole left (card 20) → preserves the exact desktop x-position.
   - In the existing `@media (max-width: 600px)` block add `.fs-label::before { left: -28px }`
     (label left = card 48 there → hole stays at card 20, preserving today's mobile x-position).
   - `.fs-label` is a flex child of `.fee-stub`, so it is already blockified — `position: relative`
     is safe; the `clip-path` still contains the hole.

## Non-goals

- No index.html / script.js changes; no `?v=` bump.
- No changes to glance badges, ticker diamonds, `h3` diamonds, buttons, `.fab`, menu icon —
  already aligned (≤0.5px, except `h3` ink-box artifact).
- `.h-circle` (hero art) and `.quote::after` (quote watermark) are not text-associated — untouched.
- `.fs-label` `margin-left: 30px` stays (horizontal clearance for the hole).

## Verification

Browser at 1200×800 and 390×844: re-run the center-vs-text probe — all deltas ≤0.5px;
hole x-position unchanged (card 20) at both widths; hole center = label center; content
still centered vs fee list (delta 0); `node test.js` passes; screenshot artifacts cleaned.
