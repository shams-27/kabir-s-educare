# Stats into the hero (placement H3) — design (2026-12-02)

## Intent

Move the three stat cards (২৬ / ৩ / ১৩) into the hero so they're visible on the first screen. User picked **H3** from the four placements offered (H1 under-CTA, H2 bottom strip, H3 hero-side, H4 full-size/breaks first-screen lock): *"Let's try 3, if it looks bad we will revert it."*

## The how (2 files)

1. **index.html** — move the whole `<div class="stats">…</div>` block (currently after `</section>` of the hero) into `.hero-side`, **between `hero-art` and `aside.glance`**. Order: art → stats → glance. No other markup edits; chips stay in the HTML (hidden by CSS) so reverting is a one-line CSS change or a plain git checkout.
2. **style.css**:
   - `.stats` base rule: `margin-top: 24px` → `margin: 14px` (it's now a flex child of `.hero-side`, which has no gap; the old top-margin was spacing from the hero).
   - `.stats .chips { display: none }` — the compact treatment (chips are mostly redundant with the glance list and ticker; noted to the user as the shared H1–H3 tradeoff).
   - Inside the existing `@media (min-width: 961px)` block (desktop only — mobile keeps its existing `clamp(2.4rem, 9vw, 3.4rem)` numbers and `1.1rem` labels):
     - `.hero-side .stat b { font-size: clamp(2rem, 3.2vw, 2.6rem) }` (78px → ~38px at 1200w)
     - `.hero-side .st-l { font-size: 1rem }` (keeps all three labels on one line in the ~112px-wide cells)
     - `.hero-side .stats > .blk { padding: 12px 14px 14px }` (cell height ≈ 96px)
3. **Why it fits:** `.hero-art` is `flex: 1 1 0; min-height: 0` on desktop — it absorbs the stats automatically. Expected geometry at 1200×800: stats row ≈ 96px + 28px margins → **art 288 → ≈164px** (close to the 179px the art already renders at on phones), glance 368 untouched, hero height/first-screen lock untouched (**hero bottom stays y785**), stat numbers now land above the fold.

## Known limit (accepted for the trial)

Very short desktop windows (viewport ≲ 684px tall, where the hero sits at its 540px min-height) leave the art ≈ 53px — its circle/text clip. Rare; if the user's screen hits it, the fix is a `max-height` guard hiding the art there, or revert.

## Non-goals

- No changes to hero-copy, glance, ticker, reveal/counter JS, `?v=` params, or the pending C (section-languages) doc.
- Chips are hidden, not deleted.

## Verification

Desktop 1200×800: hero bottom y785; `.stats` rect inside `.hero-side` between art and glance; art ≈164px; `.stat b` ≈38px; chips `display:none`; stat1 top < 800 (above fold); no horizontal overflow. Mobile 390×844: order art → stats (1 col) → glance, no overflow. `node test.js` passes.

## Final implementation notes (post-verify)

Actual geometry at 1200×800: art 288 → **141px** (not the estimated 164 — the art's `flex: 1 1 0` plus the glance's fixed 368px leaves 656−368−119(stats)−28(margins) = 141), stats y284–402, hero bottom still **y785**, `.h-no` text fits (scrollHeight == clientHeight, no clipping), `.h-circle` is an ellipse by design (aspect-ratio 1.55) so no squash. Chips hidden at all widths (markup kept). Mobile 390×844: art → stats (1 col, y194–518) → glance, no overflow.

## Superseded (2026-12-03)

The user reviewed the H3 result in the browser and said *"this is looking bad"*, then **"remove the section completely"** — the stats block (and all its CSS) has been deleted from the page entirely. This design is no longer in effect; recorded for history.

## Open items

None.
