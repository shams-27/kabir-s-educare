# Per-section card languages (option C) — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give sections ০১, ০২, ০৫, ০৬, ০৭ each a distinct structural card motif (folder tabs / screen frames / ruled notebook / paper form / postcard), CSS-only.

**Architecture:** One consolidated rule block inserted after `style.css:152` (end of `.lst` marker rules), plus two small edits inside existing rules/blocks. All selectors scoped by section ID so nothing outside the five sections moves.

**Tech Stack:** Plain CSS; Playwright computed-style probes + screenshots; `node test.js` (9 cases).

**Spec:** `docs/superpowers/specs/2026-12-02-section-card-languages-design.md` (approved)

## Amendments to the spec (found while checking spec against current code — implement these, not the literal spec text)

1. **০৬ form fields: edit the base rule `style.css:203`, don't add an `#admission .tf …` rule.** The spec's `#admission .tf input` selector (ID specificity 1,1,1) would beat the focus rule `.tf input:focus { border-color: var(--yellow) }` (0,2,1) — focus could never yellow the line, contradicting the spec's own stated intent. `.tf` exists only inside the admission form (`index.html:235–240`), so editing the base rule is equivalent and keeps focus working. Use `background-color: transparent` (longhand) — a `background:` shorthand here would risk the select-arrow images on line 204.
2. **০১ mobile tab needs `padding-inline: 18px` too, not just `margin-inline: -18px`.** The spec only says margins. At ≤600 the card padding is 18px; the desktop tab's `padding: 10px 26px` would indent tab text 8px past the card's body text. Align both.
3. **০৫ background-image vs `.blk.ink/yel` shorthands:** safe as written — `#method .blk` (ID) wins the cascade for `background-image` while `.blk.ink` still supplies `background-color`. No change needed, but the verifier must confirm the rules render on the ink and yel cards, not just the plain ones.

## Global Constraints

- `style.css` only — no `index.html`, no `script.js`, no `?v=` bump (`style.css?v=40` stays).
- No git commits (the user commits their own changes).
- `node test.js` must pass (9/9) before finishing.
- Verify in a browser at **1200×800 and 390×844** before claiming done.
- Clean `.playwright-mcp/` artifacts; kill any server you start.
- If VSCode buffers are open on `style.css`: user must **Revert File** first.
- Browser cache serves stale CSS — disable HTTP cache via CDP during verification.

## Review Focus

- **Tab flushness + mobile alignment:** `#why .blk h3` top edge == card top edge at both widths; tab text x == card body text x (18px) at 390 → Task 1.
- **০৬ focus still yellows:** focus an input, `border-bottom-color` must become `--yellow` → Task 3 (the amended selector exists precisely to keep this).
- **০৬ select arrows survive:** computed `background-image` on `#courseSel` still has 2 gradients after the `background-color` change → Task 3.
- **০৫ rules on ALL card shades:** `background-image ≠ none` on ink, plain, AND yel `#method` cards (spec amendment 3) → Task 3.
- **০২ LED not over text:** green dot sits in the bottom padding band on all three cards incl. the wide s12 → Task 2.
- **No horizontal overflow** at either width after every task (negative margins are exact, but assert it) → each task's probe + Task 4.

## Baseline (captured by Task 1 before its edits)

- Hero bottom Y at 1200×800: _Task 1 records the value here and in its report; Task 4 asserts it unchanged._

---

### Task 1: ০১ folder tabs

**Files:** Modify `style.css` — new block after line 152; one line inside `@media (max-width: 600px)` (starts line 288).

- [ ] **Step 0: Record baseline** — start server (`python3 -m http.server 8377 --bind 127.0.0.1`, background), Playwright at 1200×800, measure `document.querySelector('.hero').getBoundingClientRect().bottom`. Report the number.
- [ ] **Step 1: Add the tab rules** after `style.css:152` (`.blk.red .lst li::before`):

```css
/* ===== section languages ===== */
#why .blk { padding-top: 0 }
#why .blk h3 { margin: 0 -26px 14px; padding: 10px 26px; background: var(--board); border: 1px solid var(--line-2); border-bottom: 0; border-radius: var(--r) var(--r) 0 0 }
#why .blk h3::before, #why .blk .lst li::before { background: var(--blue) }
```

(Specificity: `#why .blk h3` beats base `.blk h3` — kills the dashed rule and 12px padding-bottom; `#why .…::before` beats `.blk.tint .lst li::before` — all three cards' markers go blue, per the demo.)

- [ ] **Step 2: Mobile override** — inside the existing `@media (max-width: 600px)` block add:

```css
  #why .blk h3 { margin-inline: -18px; padding-inline: 18px }
```

- [ ] **Step 3: Probe both widths** (`?v=lang1a` / `?v=lang1m`):

```js
() => {
  const rb = el => el.getBoundingClientRect();
  const card = document.querySelector('#why .blk');
  const h3 = card.querySelector('h3');
  const cs = getComputedStyle(h3);
  const csCard = getComputedStyle(card);
  return JSON.stringify({
    flush: Math.round((rb(h3).top - rb(card).top) * 10) / 10,          // must be 0
    tabBg: cs.backgroundColor,                                          // rgb(16,21,20) = --board
    tabMarginLeft: cs.marginLeft,                                       // -26 desktop / -18 mobile
    tabPadLeft: cs.paddingLeft,                                         // 26 desktop / 18 mobile
    textAlignDelta: Math.round((rb(h3).paddingLeft + rb(h3).left - (rb(card).left + parseFloat(csCard.paddingLeft))) * 10) / 10, // ~0 (tab text vs body text)
    markerBg: getComputedStyle(document.querySelector('#why .blk.tint .lst li'), '::before').backgroundColor, // blue
    markerBgPlain: getComputedStyle(document.querySelector('#why .blk.s4 .lst li'), '::before').backgroundColor, // blue too
    overflow: document.documentElement.scrollWidth - window.innerWidth   // must be <= 0
  });
}
```

Expected: `flush` 0; `tabBg` = board dark; margins/padding per width; `textAlignDelta` ≤1; both marker bgs blue; `overflow` ≤0. Screenshot one ০১ card at each width — tab reads as a folder tab flush at the top.

---

### Task 2: ০২ screen frames + ০৭ postcard

**Files:** Modify `style.css` — append to the Task 1 block (same `/* ===== section languages ===== */` area).

- [ ] **Step 1: Add rules:**

```css
#smart .blk::before { content: ""; position: absolute; inset: 7px; border: 1px solid var(--line-2); border-radius: 4px; pointer-events: none }
#smart .blk::after { content: ""; position: absolute; right: 14px; bottom: 11px; width: 7px; height: 7px; border-radius: 50%; background: var(--green) }
#contact .blk::before { content: ""; position: absolute; inset: 8px; border: 1px dashed var(--line-2); border-radius: 6px; pointer-events: none }
```

(`.blk` already `position: relative`; neither `#smart` nor `#contact` card uses any pseudo-element today — verified. Bezel/LED sit inside the 26px/28px desktop and 18px/24px mobile padding bands: 7px inset < 18px; LED occupies bottom 11–18px < 24px.)

- [ ] **Step 2: Probe both widths** (`?v=lang2a` / `?v=lang2m`):

```js
() => {
  const dcs = el => getComputedStyle(el);
  const smart = [...document.querySelectorAll('#smart .blk')];
  const contact = [...document.querySelectorAll('#contact .blk')];
  const led = dcs(smart[0], '::after');
  const bezel = dcs(smart[0], '::before');
  const post = dcs(contact[0], '::before');
  // LED must sit fully inside the card's bottom padding band
  const card = smart[0].getBoundingClientRect();
  const ledBottomGap = parseFloat(getComputedStyle(smart[0]).paddingBottom) - (11 + 7);
  return JSON.stringify({
    smartCount: smart.length, contactCount: contact.length,          // 3 and 2
    bezelBorder: bezel.borderTopStyle + ' ' + bezel.borderTopWidth,   // solid 1px
    bezelInset: bezel.top,                                            // 7px
    ledBg: led.backgroundColor,                                       // green
    ledBottomGap,                                                      // >= 0 (inside padding band)
    postBorder: post.borderTopStyle,                                   // dashed
    postInset: post.top,                                               // 8px
    overflow: document.documentElement.scrollWidth - window.innerWidth // <= 0
  });
}
```

Expected: counts 3/2; bezel solid 1px @7px; LED green with `ledBottomGap` ≥0 on the widest card (s12); post dashed @8px; no overflow. Screenshot: ০২ wide card (bezel reads as widescreen, LED bottom-right, not over text) + ০৭ both cards (dashed frame, not clipped).

---

### Task 3: ০৫ ruled notebook + ০৬ paper form

**Files:** Modify `style.css` — append to the section-languages block; edit base rule line 203.

- [ ] **Step 1: Notebook rules** (append):

```css
#method .blk { background-image: repeating-linear-gradient(transparent 0 31px, rgba(239, 234, 221, .055) 31px 32px) }
#method .blk .lst li { border-top: 0 }
```

- [ ] **Step 2: Form fields — edit `style.css:203` in place** (spec amendment 1):

```css
.tf input, .tf select { width: 100%; height: 54px; padding: 0 16px; border: 0; border-bottom: 1px solid var(--line-2); border-radius: 0; background-color: transparent; color: var(--chalk); font: 500 1.05rem var(--f-body); transition: border-color .15s }
```

(`border: 0` then `border-bottom: …` = bottom line only; `border-radius: 0`; `background-color` longhand keeps line 204's select-arrow `background-image`. The existing focus rule on line 206 yellows the remaining border — equal-or-higher specificity, unchanged.)

- [ ] **Step 3: Offer card echo** (append):

```css
.adm-offer .eyebrow, .adm-offer p { border-bottom: 1px dashed var(--line-2); padding-bottom: 14px }
```

- [ ] **Step 4: Probe both widths** (`?v=lang3a` / `?v=lang3m`):

```js
() => {
  const dcs = (el, p) => getComputedStyle(el, p);
  const methodCards = [...document.querySelectorAll('#method .blk')];
  const input = document.querySelector('#form input');
  const sel = document.querySelector('#courseSel');
  const eb = document.querySelector('.adm-offer .eyebrow');
  return JSON.stringify({
    ruleBgs: methodCards.map(c => dcs(c).backgroundImage !== 'none'),     // all true (ink, plain, yel)
    liBorder: dcs(document.querySelector('#method .lst li')).borderTopWidth, // 0px
    inputBottom: dcs(input).borderBottomWidth + ' ' + dcs(input).borderTopWidth, // "1px 0px"
    inputRadius: dcs(input).borderRadius,                                 // 0px
    inputBg: dcs(input).backgroundColor,                                  // transparent-ish (shows panel)
    selectArrows: dcs(sel).backgroundImage.split('gradient').length - 1,  // 2
    offerBorder: dcs(eb).borderBottomStyle,                                // dashed
    overflow: document.documentElement.scrollWidth - window.innerWidth      // <= 0
  });
}
```

Expected: all `ruleBgs` true; `liBorder` 0px; input bottom 1px / top 0px; radius 0; arrows 2; offer dashed; no overflow.

- [ ] **Step 5: Focus check (critical — spec amendment 1 exists for this):** `browser_evaluate` `document.querySelector('#form input').focus()` then read `borderBottomColor` — must be yellow (`rgb(255, 196, 0)`-ish, i.e. `--yellow`). Report the raw value.

- [ ] **Step 6: Screenshots** — ০৫ card (hairline rules visible, no doubled li separators, bullets intact) and ০৬ form (bottom-line fields, arrows present, offer rows dashed) at both widths.

---

### Task 4: Full verification sweep (independent verifier)

**Files:** none — verification only.

- [ ] **Step 1:** `node test.js` → 9/9.
- [ ] **Step 2:** `git diff style.css` — contains ONLY: the section-languages block, the ≤600 `#why` line, the line-203 edit. No `?v=` bumps, no other files (`git status`: `M style.css` + docs untracked/modified only).
- [ ] **Step 3:** Re-run all probes from Tasks 1–3 at 1200×800 and 390×844 — every expectation holds. Plus:
  - Hero bottom Y at 1200×800 == Task 1's recorded baseline.
  - `document.documentElement.scrollWidth <= innerWidth` at both widths.
  - Focus yellows the input's bottom border (raw color reported).
  - 11 wrapping `.lst li` items at 390 still have dot delta ≤0.5 (Task 1's `#why` marker recolor must not touch the `margin-top` fix — recompute a `#why` dot delta specifically).
- [ ] **Step 4:** Zero console errors at both widths.
- [ ] **Step 5:** Visual pass — screenshots of all five section motifs at both widths; confirm each motif is distinct and nothing is clipped/overlapping.
- [ ] **Step 6:** Report PASS/FAIL per item with raw numbers. Do NOT edit files. Do not kill the server (orchestrator cleans up).
