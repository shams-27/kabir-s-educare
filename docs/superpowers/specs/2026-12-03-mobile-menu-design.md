# Mobile menu redesign — full-screen index (option A) — design (2026-12-03)

> Status: **awaiting approval** (user picked option A from the visual-companion mockups).

## Intent

The ≤960px hamburger menu is a plain dropdown: six bare text rows on `--panel` over a scrim. It works but reads "plain and empty" — none of the site's personality. The user chose **A · Full-screen index** from three mockups: the menu becomes a full-viewport numbered index echoing the section numbers (০১–০৬), with a call button pinned at the bottom.

## Approaches (mockup round, 2026-12-03)

- **A (chosen)** — full-screen sheet, numbered rows, bottom call CTA. Most dramatic; nothing competes behind it.
- **B** — richer dropdown (header, numbers, footer strip). Rejected: still a dropdown; user wanted the stronger reading.
- **C** — yellow inversion of the dropdown. Rejected: loud but small.

## Scope

- **Modify:** `style.css` `@media (max-width: 960px)` block (lines ~267–288).
- **Modify:** `index.html` — add one `<li class="mcta">` call link inside `#menu` (hidden >960 via CSS).
- **Untouched:** `script.js` (all existing behavior — link-close, Esc, outside-click, scroll lock, stagger, icon swap — carries over as-is); desktop nav; `?v=` params.

## The how

### 1. The sheet (replaces the dropdown positioning)
Inside the existing ≤960 block, `nav ul` becomes:
- `position: fixed; inset: 0` — covers viewport. It sits in the appbar's stacking context (`.appbar` z-20), so it paints over the ticker (static, glued under the nav) and page content, and under `.fab` (z-30, already hidden while menu is open) and `#toast` (z-40).
- `background: var(--board)` (the mockup's sheet is board, not panel), `flex-direction: column`, `overflow-y: auto`.
- `padding-top: calc(68px + env(safe-area-inset-top, 0px))` — clears the nav row; `padding-bottom: env(safe-area-inset-bottom, 0px)`.
- Logo and close button must paint above the sheet: `.logo, .icon-btn { position: relative; z-index: 2 }` (scoped to the ≤960 block). The appbar's own board bg makes the bar row and sheet read as one continuous surface — matching mockup A, where the bar shows logo + ✕ over the sheet.
- The existing open/close animation (opacity + translateY, visibility) and per-li stagger (`--i`, 45ms steps) keep working unchanged — they're class-driven, not geometry-driven.

### 2. Numbered rows
- `nav ul { counter-reset: mn }`, `nav li { counter-increment: mn }`.
- `nav li a { display: flex; align-items: center; gap: 14px; … }` with `a::before { content: counter(mn, bengali); color: var(--yellow); font-weight: 800; font-size: .8rem; min-width: 1.8em }` — same `counter(n, bengali)` technique the glance list already uses.
- Row sizing: `padding: 15px 22px; font-size: 1.15rem` (up from 14px/16px, 1.05rem).
- Keep the existing `nav li + li` hairline divider and the yellow left-border hover/active style (both already exist for the dropdown).
- Numbers count only the six nav items — the CTA li gets `counter-increment: none`.

### 3. Bottom call CTA
- Markup: `<li class="mcta"><a href="tel:+8801718784105"><svg class="ic">…#i-phone…</svg> কল করুন ০১৭১৮-৭৮৪১০৫</a></li>` as the last `li`.
- CSS: `.mcta { display: none }` at base (desktop), `display: block` + `margin-top: auto` in the ≤960 block; `border-top: 0` (no divider above it); its `a` styled like a `.btn` (yellow, centered, `justify-content: center`, `min-height: 54px`, radius 8px) but spanning the sheet width with side margins.

### 4. Known behavior changes (accepted)
- **Tapping dead sheet space does not close the menu** (the sheet is inside `.appbar`, so the outside-click handler ignores it). Close paths: button, Esc, or any link tap — same as today's dropdown had minus scrim-tap. Acceptable; noted rather than patched with JS.
- The scrim element stays in markup/JS and keeps toggling, but is never visible behind the full-screen sheet — harmless, no code removed.
- The ticker is hidden while the menu is open (covered by the sheet) — it was visible under the old dropdown's top edge only by accident of geometry.

## Non-goals

- No `script.js` changes; no desktop (>960) changes; no `?v=` bump; no new colors (yellow/board/line only).
- No search, no section sub-items, no animations beyond the existing stagger.

## Verification

Browser at 390×844 and 1200×800: open menu → sheet covers viewport (ticker + content hidden), logo + ✕ visible above it, rows numbered ০১–০৬ with yellow numerals, call button pinned at bottom (safe-area aware), stagger plays, link tap closes + navigates, Esc closes, scroll locked while open, button toggles icon/aria. Desktop nav unchanged (no numbers, no CTA li). No horizontal overflow. `node test.js` 9/9.
