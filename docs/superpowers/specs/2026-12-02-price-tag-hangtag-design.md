# Price tag → hang-tag (option B) — design (2026-12-02)

> **Amendment (approved with modification):** the user approved B but "avoid the yellow fill" — the tag gets the site's default dark panel instead: markup drops the `red` class (→ `.blk` panel/chalk), the amount becomes `--yellow` (the site's signature number treatment), the note `--dim`, and the dashed rule is light (`rgba(239,234,221,.3)`) instead of dark. All other items below stand as written.

## Intent

Restyle the ১২০০ monthly-salary card (`.fee-stub`, "মাসিক বেতন") per visual-companion **option B — hang-tag**, chosen by the user in terminal ("B"; no click event recorded). Bigger number, literal price-tag silhouette. Current state: yellow card (`.blk.red` = `--yellow` bg), left-aligned, amount `clamp(3.4rem, 26cqi, 7rem)` ≈ 98px at the 375px card.

## Approaches considered

- **A · Centered & bigger** — same card, centered, number 124px. Rejected: too small a style change for the ask.
- **B · Hang-tag (chosen)** — punched hole, cut top-right corner, dashed line under the number, number 122px in the mockup. Matches "price tag" literally.
- **C · Dark inversion** — yellow number on dark panel, 134px. Rejected: loses the page's single yellow attention card.

## The how (style.css only — no markup, no JS)

1. **`.fee-stub` (line 170)** — add the tag silhouette and hole clearance:
   `padding: 24px 22px 22px 60px` (left indent for the hole; overrides `.blk` padding),
   `clip-path: polygon(0 0, calc(100% - 46px) 0, 100% 46px, 100% 100%, 0 100%)` (cut top-right corner).
   Keep `border-radius: var(--r)` (rounded corners survive the clip, as in the mockup), `min-height: 280px`, `gap: 10px`, `container-type: inline-size`.
   **Accepted consequence:** `clip-path` clips the card's `box-shadow`, so the tag renders flat — exactly what the approved mockup showed; the cut corner is the identity. A shadow would need a markup wrapper (non-goal).
2. **Delete `.fee-stub::before` (line 171)** — the giant faint ৳ watermark is not in the approved mockup. Also **delete line 333** `.fee-stub::before { text-shadow: … }` (it exists only for that watermark).
3. **Delete `.fee-stub > * { position: relative }` (line 172)** — existed only to stack text above the watermark.
4. **Add `.fee-stub::after`** — the punched hole: `content: ""; position: absolute; left: 20px; top: 22px; width: 22px; height: 22px; border-radius: 50%; background: var(--board); box-shadow: inset 0 1px 3px rgba(0, 0, 0, .5)` — the page color shows through the tag.
5. **`.fs-label` (line 173)** — recede to an eyebrow so the number dominates: `font-size: clamp(1rem, 4cqi, 1.2rem)` (≈26px → 16px) + `letter-spacing: .1em`.
6. **`.fs-amt` (line 174)** — bigger: `font-size: clamp(3.4rem, 32cqi, 8rem)` → **120px desktop (+23%), 114.6px mobile**. 32cqi (not the mockup's 34) because the hole indent leaves 289px/288px of content width at 375px/358px cards, and the mockup's digit-width ratio says 33cqi+ overflows mobile by 1–2px; 32cqi fits both with margin. `small "/-"` stays `.4em`.
7. **`.fs-note` (line 176)** — add B's dashed separator: `border-top: 2px dashed rgba(20, 24, 26, .35); padding-top: 8px`. Size unchanged (the mockup drew it slightly smaller; nobody asked to shrink body text).
8. **Mobile media block** — add `.fee-stub { padding-left: 52px }`: mobile `.blk` padding is 18px left, which would put the description text under the hole (hole spans x20–42).

## Non-goals

- No index.html / script.js changes; no changes to `.fee-list`, grid spans, other cards.
- No drop-shadow wrapper to rescue the clipped shadow.
- No `/` `?v=` bump.

## Verification

Browser at 1200px and 390px: `১২০০/-` fits its content box (`scrollWidth ≤ content width`), hole renders at left with ≥10px clearance to text, cut corner visible, note's dashed rule under the number, fee-list rows still centered (yesterday's fix), `node test.js` passes.

## Final implementation notes (supersede items 1, 5, 6, 8)

- **No padding override on `.fee-stub`** — it keeps `.blk`'s `26px 26px 28px`. Hole clearance is ` .fs-label { margin-left: 30px }` instead (label starts at card-rel 56 desktop / 48 mobile, hole ends at 42). The 60px card indent from the original plan and the mobile `padding-left: 52px` fix were dropped — unnecessary once only the label needed to dodge the hole; the amount starts at card-rel 26 with the hole far above it.
- **Amount sizing corrected**: `cqi` resolves against the *content* box (padding excluded), and Noto Bengali digits are wider than the mockup's fallback font (measured text/font ratio 2.76 vs the mockup's ~2.4). Final: `clamp(3.4rem, 34cqi, 7rem)` → **109.7px desktop / 109.5px mobile**, ~20px slack at both 1200px and 390px (Range-measured text width vs content width).
- Everything else (silhouette, hole, watermark removal, eyebrow label, dashed note, dark panel + yellow amount) shipped as written.

## Open items

None.
