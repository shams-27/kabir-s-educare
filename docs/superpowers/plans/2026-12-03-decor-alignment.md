# Decorative-Element Alignment Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Center every decorative marker (list dots, contact pin/phone SVGs, price-tag punch hole) on its associated text, per the approved design doc.

**Architecture:** Three surgical `style.css` edits — two `em`-based `margin-top` corrections that track font-size at every breakpoint, and one pseudo-element relocation (the punch hole moves from the card to the label it must align with). No markup or JS changes.

**Tech Stack:** Plain CSS, verified with Playwright browser probes (computed-style math + `getBoundingClientRect`), `node test.js` (9 cases).

**Spec:** `docs/superpowers/specs/2026-12-03-decor-alignment-design.md`

## Global Constraints

- `style.css` only — no `index.html`, no `script.js` changes.
- Never bump `?v=` cache params (`style.css?v=40` stays).
- No git commits (the user commits their own changes).
- `node test.js` must pass (9/9) before finishing.
- Verify in a browser at **1200×800 and 390×844** before claiming done.
- Clean screenshot artifacts from `.playwright-mcp/` when finished; kill any server started for verification.
- If VSCode buffers are open on `index.html`/`style.css`: user must **Revert File** first (stale buffers have wiped work).

## Review Focus

- **Wrapping list items:** a `.lst li` that breaks to 2 lines must keep its dot on the *first* line (flex-start + fixed first-line margin). Probe any wrapping li at 390px → Task 1.
- **Glance badges unaffected:** `.glance .lst li::before` has `margin: 0` and higher specificity — must stay 0 after Task 1's edit to the base rule → Task 1 probe asserts glance badge delta unchanged (−0.5px).
- **Hole x-position preserved:** hole must remain at card-relative x=20 at all widths (desktop `left: -36px` against label at card 56; ≤600px override `-28px` against label at card 48) → Task 2 probe asserts x=20 at both widths.
- **Hole stays inside clip-path:** the new `::before` sits at card x 20–42 (clip only cuts the top-right corner) → Task 2 visual/probe check.
- **Fee-list centering intact:** stub content must remain vertically centered against the fee list (delta 0) after the `::after` deletion → Task 2 probe.

---

### Task 1: Marker margin fixes (list dots + contact icons)

**Files:**
- Modify: `style.css:148` (`.lst li::before`)
- Modify: `style.css:218` (`.contact p .ic`)

**Interfaces:**
- Consumes: body `line-height: 1.8` (so half-line = `.9em`); dot height 7px; `.ic` height 1.2em.
- Produces: dot center = first-line center; contact icon center = first-line center. Task 3's full-page probe asserts these hold.

- [ ] **Step 1: Fix the list-dot margin**

In `style.css` line 148, change:

```css
.lst li::before { content: ""; width: 7px; height: 7px; margin-top: .85em; background: var(--yellow); border-radius: 50%; flex: none }
```

to:

```css
.lst li::before { content: ""; width: 7px; height: 7px; margin-top: calc(.9em - 3.5px); background: var(--yellow); border-radius: 50%; flex: none }
```

(.9em = half of line-height 1.8; 3.5px = half the 7px dot.)

- [ ] **Step 2: Fix the contact-icon margin**

In `style.css` line 218, change:

```css
.contact p .ic { margin-top: .45em }
```

to:

```css
.contact p .ic { margin-top: .3em }
```

(.9em half-line − .6em half-icon = .3em.)

- [ ] **Step 3: Probe both widths — dots, contact icons, glance unchanged**

Start server if not running: `python3 -m http.server 8377 --bind 127.0.0.1` (background). Then Playwright `browser_evaluate` at **1200×800** and **390×844** with this probe (same math as the audit):

```js
() => {
  const rb = el => el.getBoundingClientRect();
  const rd = n => { const r = document.createRange(); r.selectNodeContents(n);
    return [...r.getClientRects()].filter(x => x.height > 1)[0] || null; };
  const mid = r => r ? (r.top + r.height / 2) : null;
  const d = (a, b) => Math.round((a - b) * 10) / 10;
  const out = {};
  const lis = [...document.querySelectorAll('.lst li')].filter(l => !l.closest('.glance') && !l.closest('.fee-list'));
  out.dots = lis.slice(0, 5).map(l => {
    const cs = getComputedStyle(l, '::before');
    const padT = parseFloat(getComputedStyle(l).paddingTop);
    const lh = parseFloat(getComputedStyle(l).lineHeight);
    const t = rd(l);
    const lines = t ? Math.round(t.height / lh) : 1;
    return { delta: d(rb(l).top + padT + parseFloat(cs.marginTop) + parseFloat(cs.height) / 2,
                      rb(l).top + padT + lh / 2), lines };
  });
  const cp = document.querySelector('.contact p');
  out.contact = d(rb(cp.querySelector('.ic')).top + rb(cp.querySelector('.ic')).height / 2,
                  rb(cp).top + parseFloat(getComputedStyle(cp).lineHeight) / 2);
  const g = document.querySelector('.glance .lst li');
  const gt = rd([...g.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim())[0]);
  out.glance = d(rb(g).top + rb(g).height / 2, mid(gt));
  return JSON.stringify(out);
}
```

Expected: every `dots[].delta` ≤ 0.5 (and `lines` records any wrapping item — its delta must also be ≤0.5 since the margin targets the first line); `contact` ≤ 0.5 (was +2.7/+2.5); `glance` ≈ −0.5 (unchanged).

---

### Task 2: Price-tag punch hole follows its label

**Files:**
- Modify: `style.css:161` (delete `.fee-stub::after`)
- Modify: `style.css:162` (`.fs-label` gains `position: relative`; add `.fs-label::before`)
- Modify: `style.css:288+` — the existing `@media (max-width: 600px)` block — add the mobile `left` override

**Interfaces:**
- Consumes: `.fs-label` is a flex child of `.fee-stub` (blockified, safe to position against); label left edge = card 56 desktop (padding 26 + margin 30), card 48 ≤600px (padding 18 + margin 30). Hole styling copied verbatim from the deleted rule.
- Produces: hole center = label center at any card height; hole x = card 20 at all widths. Task 3 asserts both.

- [ ] **Step 1: Delete the card-anchored hole**

Remove this line from `style.css` (line 161):

```css
.fee-stub::after { content: ""; position: absolute; left: 20px; top: 22px; width: 22px; height: 22px; border-radius: 50%; background: var(--board); box-shadow: inset 0 1px 3px rgba(0, 0, 0, .5) }
```

- [ ] **Step 2: Re-anchor the hole to the label**

In `style.css` line 162, change:

```css
.fee-stub .fs-label { font-weight: 800; font-size: clamp(1rem, 4cqi, 1.2rem); letter-spacing: .1em; margin-left: 30px }
```

to:

```css
.fee-stub .fs-label { position: relative; font-weight: 800; font-size: clamp(1rem, 4cqi, 1.2rem); letter-spacing: .1em; margin-left: 30px }
.fee-stub .fs-label::before { content: ""; position: absolute; left: -36px; top: 50%; translate: 0 -50%; width: 22px; height: 22px; border-radius: 50%; background: var(--board); box-shadow: inset 0 1px 3px rgba(0, 0, 0, .5) }
```

(`-36px` = card 20 − label card 56 → desktop x-position unchanged.)

- [ ] **Step 3: Add the ≤600px left override**

Inside the existing `@media (max-width: 600px)` block (starts `style.css:288`), add:

```css
  .fee-stub .fs-label::before { left: -28px }
```

(`-28px` = card 20 − label card 48 → mobile x-position unchanged.)

- [ ] **Step 4: Probe — hole center = label center, x = 20, content still centered**

Playwright `browser_evaluate` at **1200×800** and **390×844**:

```js
() => {
  const rb = el => el.getBoundingClientRect();
  const d = (a, b) => Math.round((a - b) * 10) / 10;
  const stub = document.querySelector('.fee-stub');
  const lbl = document.querySelector('.fs-label');
  const cs = getComputedStyle(lbl, '::before');
  const sr = rb(stub), lr = rb(lbl);
  const holeLeft = lr.left + parseFloat(cs.left);
  const s8 = document.querySelector('.fee-list').parentElement;
  const mid = el => { const r = [...el.children].map(k => rb(k));
    return (Math.min(...r.map(x => x.top)) + Math.max(...r.map(x => x.bottom))) / 2; };
  return JSON.stringify({
    holeLeftFromCard: Math.round(holeLeft - sr.left),        // must be 20
    stubContentVsList: d(mid(stub), mid(s8)),                // must be ~0 (content still centered)
    afterGone: getComputedStyle(stub, '::after').content === 'none'
  });
}
```

Expected: `holeLeftFromCard` = 20; `stubContentVsList` ≤ 1 (was 0); `afterGone` = true. Hole-vs-label vertical centering is guaranteed by construction (`top: 50%; translate: 0 -50%` on the label) — confirm visually with a screenshot + PIL pixel probe that the hole renders as a dark circle on the label's row, inside the card, not clipped.

---

### Task 3: Full verification sweep

**Files:**
- None modified — verification only.

**Interfaces:**
- Consumes: Tasks 1–2 edits; running server on 8377.

- [ ] **Step 1: Run the regression gate**

Run: `node test.js`
Expected: `9/9` pass (output lists all cases passing).

- [ ] **Step 2: Re-run the Task 1 + Task 2 probes at both widths**

Expected: all deltas ≤ 0.5px; hole at card 20 both widths; stub content centered vs fee list; glance/ticker/h3/buttons unchanged (≤1px).

- [ ] **Step 3: Zero console errors**

Playwright console check on load at 1200 and 390.
Expected: 0 errors.

- [ ] **Step 4: Cleanup**

Kill the `python3 -m http.server 8377` process; delete `.playwright-mcp/` screenshot artifacts from the repo.
Expected: `git status` shows only `style.css` + the two docs files modified/added.
