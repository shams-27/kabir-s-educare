# Hero frame → frameless editorial — design (2026-12-02)

## Intent

Bring the hero frame in line with the site's new borderless-card language (cards lost their 1px borders this session and gained shadows; the hero still had one). The user picked style **C — frameless editorial** from three mockups shown in the brainstorming companion.

## Approaches considered

- **A · One floating panel** — same 7/5 split, one box, border + inner divider removed, depth from shadow. Smallest change, exactly matches the cards.
- **B · Two cards + gutter** — copy and side become two separate shadowed panels with a gap. More modular, but changes the composition.
- **C · Frameless editorial (chosen)** — no box at all: the headline sits straight on the page grid; only the art + glance stays a card. Boldest; the hero merges with the page. Chosen for the editorial, open feel that matches the borderless cards.

## Goals

- `.hero` loses its frame entirely: no border, no panel background, no radius, no `overflow: hidden`.
- `.hero-side` (art + glance) becomes the single card: `var(--panel)` background, `border-radius: 16px` (kept from the old hero, since the side card is hero-scale, not card-scale), `box-shadow: 0 12px 28px rgba(0, 0, 0, .3)` — the exact shadow `.blk`/`.cl` now use.
- Zero layout-metric changes: 7/5 columns, desktop height calc (`100svh - 68 - 36 - 40`), mobile stacking order, stats position all untouched.

## Non-goals

- No copy, badge, CTA, or glance-list content/styling changes.
- No JS changes; no radius/shadow changes anywhere else; no changes to `.vtxt`.

## The how (style.css only)

1. `.hero` (line ~72): drop `border: 1px solid var(--line-2)`, `background: var(--panel)`, `border-radius: 16px`, `overflow: hidden`. Keep grid columns, `margin-top`, `position: relative` (anchors `.vtxt`).
2. `.hero-side` (line ~84): add card treatment — `background: var(--panel); border-radius: 16px; overflow: hidden; box-shadow: 0 12px 28px rgba(0, 0, 0, .3)`; drop `border-left`.
3. `.hero-art` (line ~85): drop `border-bottom` — the art's background against the glance's `var(--panel)` background replaces the dividing line as the color step. **Implementation call (deviates from the draft):** art background set to `#0a0e0d` (footer color) instead of `var(--board)` — board *is* the page background, so the card's top edge would have blended into the page; `#0a0e0d` is also what the approved mockup actually showed.
4. Mobile rule `@media (max-width: 961px)` (line ~289): delete `.hero-side { border-left: 0; border-top: 1px solid var(--line-2) }` entirely (both borders are gone).
5. Everything else (desktop height/flex rules at ~248-257, `.glance`, `.h-circle`, `.h-no`) stays as-is.

## Verification

Browser check at 1200px and 390px: copy sits on the page grid, art+glance card renders with shadow and clipped corners, hero bottom still lands at y≈785 (stats peek unchanged), sticky nav/ribbon and mobile menu unaffected; `node test.js` passes.

## Open items

None identified.
