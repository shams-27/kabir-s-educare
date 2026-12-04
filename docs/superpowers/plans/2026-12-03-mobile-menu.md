# Mobile Menu Redesign (Full-Screen Index) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the ≤960px hamburger dropdown into a full-viewport numbered index (০১–০৬) with a pinned call button, per the approved option-A design.

**Architecture:** Pure CSS/HTML change: inside the existing `@media (max-width: 960px)` block, `#menu` goes from an absolutely-positioned dropdown to `position: fixed; inset: 0` on `--board`, with CSS-counter Bengali numerals on each row and one new `<li class="mcta">` call CTA. `script.js` is untouched — link-close, Esc, outside-click, scroll lock, stagger, and icon swap all carry over because they are class-driven, not geometry-driven.

**Tech Stack:** Plain CSS (existing custom properties), static HTML, existing `test.js` gate, Playwright for verification.

**Spec:** `docs/superpowers/specs/2026-12-03-mobile-menu-design.md`

## Global Constraints

- Never bump `?v=` params (`style.css?v=40`, `script.js?v=14`).
- No `script.js` changes; no changes >960px (desktop nav stays as-is: no numbers, no CTA li).
- Only existing tokens: `--board`, `--yellow`, `--chalk`, `--line-2`, `--panel`, `--ink`, `--r: 10px`.
- No commits — the user commits manually, titled "update".
- Verification always at 390×844 (primary) and 1200×800 (regression), with HTTP cache disabled via CDP (browser serves stale `style.css?v=40`).
- Smooth-scroll trap: set `document.documentElement.style.scrollBehavior = 'auto'` before `scrollIntoView`; wait ~700ms after scroll before screenshotting.
- `node test.js` must print `phone pattern OK (9 cases)` after every task.

## Review Focus

- **Sheet covers ticker + content:** the ticker (`.tk-wrap`, static, glued under nav) must be hidden while open — pin with a probe asserting no part of `.tk-wrap` is visible above the sheet (it is covered; `elementFromPoint` at ticker center returns the sheet or its child).
- **Logo + close button paint above the sheet:** `.logo`/`.icon-btn` get `z-index: 2` inside `.appbar`'s stacking context (z-20) — pin with a probe that `elementFromPoint` at the logo and button centers returns those elements while the menu is open.
- **Desktop regression:** >960px must show the inline nav with no numerals, no CTA li, no fixed positioning — pin by probing `#menu` computed `position` is `static` (the base rule's value) and `.mcta` `display: none` at 1200×800.
- **Safe areas / short screens:** sheet is `overflow-y: auto` with safe-area padding — pin that `#menu` scrollHeight ≥ clientHeight is allowed but the CTA is reachable (`getBoundingClientRect().bottom <= innerHeight` after scrolling to bottom) at 390×844.
- **Counter numbering excludes the CTA:** rows show ০১–০৬ and the CTA shows no numeral — pin with a screenshot + assert `.mcta` has no `::before` counter content (its `counter-increment: none`).

---

### Task 1: Full-screen sheet + numbered rows (CSS)

**Files:**
- Modify: `style.css` — `@media (max-width: 960px)` block (starts line 267), specifically the `nav ul` rule (lines 269–274) and `nav li a` rule (line 280)

**Interfaces:**
- Consumes: existing classes `.appbar` (z-index 20), `.logo`, `.icon-btn`, `#menu`, `nav li a`; existing tokens above.
- Produces: full-screen `#menu` sheet with numbered rows — Task 2's `.mcta` li relies on `nav ul` being a flex column with `padding-top` clearing the nav row, and on `counter-reset: mn` / `counter-increment: mn` already set.

- [ ] **Step 1: Replace the dropdown geometry with a fixed sheet**

In `nav ul` (lines 269–274), keep the animation lines (visibility/opacity/transform/pointer-events/transition) exactly as they are; change position, background, and box:

```css
nav ul {
  position: fixed; inset: 0; flex-direction: column; gap: 0;
  padding: calc(68px + env(safe-area-inset-top, 0px)) 0 env(safe-area-inset-bottom, 0px);
  background: var(--board); overflow-y: auto; counter-reset: mn;
  visibility: hidden; opacity: 0; transform: translateY(-12px); transform-origin: top right; pointer-events: none;
  transition: opacity .2s ease, transform .28s var(--ease), visibility 0s linear .28s;
}
```

Notes for the implementer: `left/right/top/border/border-radius/box-shadow/scale` from the old dropdown are gone (a full-bleed sheet has no frame). The `scale(.97)` in the old transform is dropped because a full-viewport scale reads as a zoom glitch; `translateY(-12px)` stays. `nav ul.open` (line 275) is unchanged and still works.

- [ ] **Step 2: Paint the logo and button above the sheet**

Add inside the same media block (near the `.icon-btn` rules):

```css
.logo, .icon-btn { position: relative; z-index: 2 }
```

- [ ] **Step 3: Number the rows and enlarge them**

Add inside the media block:

```css
nav li { counter-increment: mn }
nav li a::before {
  content: counter(mn, bengali); color: var(--yellow); font-weight: 800;
  font-size: .8rem; min-width: 1.8em; letter-spacing: .06em;
}
```

Change `nav li a` (line 280) to `display: flex; align-items: center; gap: 14px; padding: 15px 22px;` (keep `border: 0; border-left: 3px solid transparent; border-radius: 8px; color: var(--chalk); font-size: 1.15rem`). Keep the existing `nav li + li` divider (line 279) and hover rule (line 281) unchanged.

- [ ] **Step 4: Verify in browser at 390×844**

Open menu, then assert via `browser_evaluate`:
- `#menu` computed `position === 'fixed'` and its rect covers the viewport (`width === innerWidth && height === innerHeight`);
- `elementFromPoint(logo center)` is `.logo`, `elementFromPoint(button center)` is `#menuBtn`;
- `elementFromPoint(ticker center)` is not inside `.tk-wrap` (covered);
- each of the six `nav li a::before` contents is `০১`…`০৬` (Bengali counter) and there are exactly 6;
- rows render with dividers and yellow hover/active left border (screenshot `menu-sheet.png` and eyeball).

- [ ] **Step 5: Desktop regression at 1200×800**

Assert: `#menu` is not `fixed` (desktop has no position override — probe `getComputedStyle(menu).position` equals the value from the base rule, i.e. `static`), `.mcta` (may not exist yet — skip that probe until Task 2) absent/hidden, desktop inline nav visible with **no** `::before` numerals (`getComputedStyle(a, '::before').content === 'none'` for the six links), and `node test.js` → `phone pattern OK (9 cases)`.

---

### Task 2: Call CTA (HTML + CSS)

**Files:**
- Modify: `index.html:47-54` — add one `<li>` as the last child of `#menu`
- Modify: `style.css` — base area (near the `.icon-btn` base rule, line 55) and the `@media (max-width: 960px)` block

**Interfaces:**
- Consumes: Task 1's flex-column sheet, `counter-reset/increment: mn`, `nav li a::before` counter.
- Produces: `.mcta` li — desktop-hidden yellow call button pinned to the sheet bottom.

- [ ] **Step 1: Add the CTA markup**

Insert after the `যোগাযোগ` li inside `#menu`:

```html
<li class="mcta"><a href="tel:+8801718784105"><svg class="ic" aria-hidden="true"><use href="#i-phone" /></svg> কল করুন ০১৭১৮-৭৮৪১০৫</a></li>
```

(`#i-phone` exists in the sprite at `index.html:34`.)

- [ ] **Step 2: CSS — hidden on desktop, styled in the sheet**

Base (next to `.icon-btn`, outside any media query):

```css
.mcta { display: none }
```

Inside the ≤960 block:

```css
.mcta { display: block; margin-top: auto; padding: 12px 16px; counter-increment: none; border-top: 0 }
.mcta a { display: flex; align-items: center; justify-content: center; gap: 10px; min-height: 54px; background: var(--yellow); color: var(--ink); border-radius: 8px; font-weight: 800; font-size: 1.05rem }
```

`margin-top: auto` in the flex column pins it to the bottom; `counter-increment: none` keeps the numeral off it (its `::before` still comes from the `nav li a::before` rule — override with `.mcta a::before { content: none }` in the same block).

- [ ] **Step 3: Verify at 390×844**

Open menu → assert: CTA visible, bottom edge ≤ `innerHeight`, `getComputedStyle(document.querySelector('.mcta a'), '::before').content === 'none'`, numerals still ০১–০৬ (six, unchanged), tap it does not navigate away but the `tel:` href is present, and `node test.js` → 9 cases. Screenshot `menu-cta.png`.

- [ ] **Step 4: Desktop regression at 1200×800**

Assert `.mcta` computed `display === 'none'` and the six nav links have no `::before` numeral.

---

### Task 3: Behavior + visual sweep (both widths)

**Files:**
- Test: none created — verification only (browser probes + `node test.js`)

**Interfaces:**
- Consumes: Tasks 1–2 final state.

- [ ] **Step 1: Behavior checks at 390×844**

With the menu open, assert each existing behavior still holds (all class/JS-driven, should pass untouched):
- tap a nav link → menu closes (`#menu` loses `.open`) and page scrolls to that section;
- `Escape` → closes;
- tap `#menuBtn` → toggles, `aria-expanded` flips, icon `use` href swaps `#i-menu` ↔ `#i-close`;
- while open: `html` has `overflow: hidden` (scroll locked), `.fab` hidden;
- `#scrim` still toggles `.show` (never visible behind the sheet — accepted per spec).

- [ ] **Step 2: Visual pass**

Screenshots at 390×844: menu closed (bar normal), menu open mid-stagger (~300ms), menu open settled. Eyeball against spec: board surface continuous with the app bar, yellow numerals, hairline dividers, yellow hover style, CTA pinned bottom. Confirm ticker + page content are not visible. Also open/close once at 1200×800 to confirm desktop nav untouched.

- [ ] **Step 3: Final gates**

`node test.js` → `phone pattern OK (9 cases)`; check `git status` shows only expected files (`style.css`, `index.html`, docs); no `?v=` diffs in `git diff`; kill any test server; delete screenshot artifacts (`.playwright-mcp/`, `menu-*.png`).

---

## Accepted behavior changes (from spec, do not "fix")

- Tapping empty sheet space does **not** close the menu (sheet lives inside `.appbar`, outside-click handler ignores it). Close paths: button, Esc, link tap.
- `#scrim` stays in markup/JS and keeps toggling but is never visible behind the full-screen sheet.
- The ticker is hidden while the menu is open (covered by the sheet).
