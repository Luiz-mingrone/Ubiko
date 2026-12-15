# Texto sobre a empresa no começo do mar — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Put a short "about the company" text at the top of the sea and move the title "Escolha um de nossos destinos" down to just before island 01.

**Architecture:** Everything lives in `index.html` (markup, CSS, the `up()` scroll loop, `layoutCards()`), with translations in `js/idioma.js`. The about text takes the title's current spot (CSS-positioned at the top of `#sea`). The title becomes map-positioned like the cards: map y `INTRO_Y`, right-aligned, set in `layoutCards()`. Both rise in with the existing `riseIn()`.

**Tech Stack:** Static HTML/CSS/vanilla JS, no build. Tests run in the browser: `tests/rota-run.js` is injected into the page and aggregates `tests/mergulho-check.js` and the other checks into `window.__rotaSummary`.

**Spec:** `docs/superpowers/specs/2026-12-15-sobre-empresa-design.md`

## Global Constraints

- Copy, PT: title **Transporte turístico em Cananéia**; text "A Ubiko leva você de barco até as ilhas e praias da região. Escolha o destino, combine a data pelo WhatsApp e a gente cuida da travessia."
- Copy, EN: title **Boat transfers in Cananéia**; text "Ubiko takes you by boat to the islands and beaches of the region. Pick a destination, set the date on WhatsApp and we take care of the crossing."
- The destination title keeps its current text: "Escolha um de nossos destinos" / "Choose one of our destinations".
- Neither element sits on the route, the boat or the WhatsApp button at rest. Dolphins and gulls avoid both.
- The title never shares the screen with the open Pereirinha card (card 0).
- Required sizes: 360×640, 375×812, 768×1024, 900×700, 1280×720 `?lang=en`, 1440×900.
- Reduced motion: both appear without the scale growth.
- The map and the route do not change, except the phone-only route start (`ROUTE_D_MOBILE`) if the about text does not fit above it.

## Review Focus

1. Switching language with the about text on screen: the taller EN/PT text is re-measured, so it never ends up over the boat start on a phone.
2. Resizing between phone and desktop with the title on screen: the title moves to its new map spot and does not cross the route.
3. Jumping with the 01 marker button: the card opens and the title is hidden, not shown on the same screen.
4. Scrolling back up from island 01: the title reappears once the card closes, and the about text fades back out near the bottom edge.
5. Dolphins never swim over the about text or the title.

---

### Task 1: About text at the top of the sea

**Files:**
- Modify: `index.html` (markup inside `#sea` next to `.sea-intro`; CSS next to the `.sea-intro` rules; `up()` rise-in; dolphin/gull avoid lists that push `.sea-intro`)
- Modify: `js/idioma.js` (EN table: `about.h`, `about.p`)
- Test: `tests/mergulho-check.js`

**Interfaces:**
- Produces: element `.sea-about` containing `<h3 data-i18n="about.h">` and `<p data-i18n="about.p">`; JS const `seaAbout`. Task 2 relies on `.sea-intro` no longer being CSS-positioned at the top.

- [ ] **Step 1: Write the failing test** in `tests/mergulho-check.js`, before the existing sea-title block:
  - `.sea-about` exists; its text (whitespace collapsed) equals PT title + text above; after `Idioma.set('en')` it equals the EN copy; restore the language.
  - Run the existing rise-in checks (invisible at page top, invisible near the bottom edge, fading/growing midway, fully shown at 30%) for `.sea-about` too: turn the current block into a loop over `['.sea-about','.sea-intro']`, with the failure text prefixed by the selector.
  - At 30% (at rest): the `.sea-about` rect does not hit route points (±12px pad, same `routePx` style as `tests/galeria-check.js`), the boat (`#boat`) or `.fab`. It stays inside the screen width with a 4px margin.
  - `window.__galAvoid()` (the dolphin avoid list) includes a rect covering the `.sea-about` centre.

- [ ] **Step 2: Run to verify it fails** — inject `tests/rota-run.js` at 1440×900.
  Expected: `mergulho` contains "sea-about missing" (or the PT copy mismatch).

- [ ] **Step 3: Implement**
  - Markup: `<div class="sea-about"><h3 data-i18n="about.h">…</h3><p data-i18n="about.p">…</p></div>` before `.sea-intro`.
  - CSS: take over the current `.sea-intro` placement rules (top, gutter, phone top 112px). Desktop (≥820px): right-aligned at the right gutter, `max-width: min(34em, 42vw)`. Phone: full width between the gutters. h3 smaller than the destination title (`clamp(20px,2.4vw,30px)`); p uses the card text size.
  - Rise-in in `up()`: the same opacity + `scale(.6→1)` code as `seaIntro`, with `transform-origin` right bottom on desktop and left bottom on phone.
  - Avoid lists: push `.sea-about`'s rect wherever `.sea-intro` is pushed.
  - If at 360×640 or 375×812 the about box bottom is below the boat at rest at the page's first sea screen, move the phone route start lower in `ROUTE_D_MOBILE` (`M500,620` → the smallest y that clears it). Ledger the value as a Ruling.

- [ ] **Step 4: Run to verify it passes** at all six sizes.
  Expected: `pass:true`, every check list empty.

- [ ] **Step 5: Commit** — `git add index.html js/idioma.js tests/mergulho-check.js && git commit -m "Mar: texto sobre a empresa no começo"`

### Task 2: Destination title just before island 01

**Files:**
- Modify: `index.html` (`.sea-intro` CSS; `layoutCards()` positioning; `up()` card-0 gate)
- Test: `tests/mergulho-check.js`

**Interfaces:**
- Consumes: `.sea-about` from Task 1 (the about box now owns the top spot).
- Produces: const `INTRO_Y=1020` (map units, the title's vertical centre; the route is at x≈340 there on both layouts, so a right-aligned title clears it).

- [ ] **Step 1: Write the failing test** in `tests/mergulho-check.js`:
  - The title's centre, converted to map units like in `galeria-check.js`, is within ±60 of `INTRO_Y`, and `INTRO_Y` is between 900 and 1300.
  - At rest (top at 30%): the title does not hit route points (±12px), `.fab` or `.sea-about`, and stays on screen with a 4px margin.
  - Card gate: scroll from the title's rest position down to island 01 in steps of vh/40. At every step where `.card.show` exists, the title's computed opacity is ≤ .001.

- [ ] **Step 2: Run to verify it fails** at 1440×900.
  Expected: "INTRO_Y not defined" or a title-position failure.

- [ ] **Step 3: Implement**
  - `const INTRO_Y=1020;` next to `MAP_H`.
  - CSS `.sea-intro`: drop the top/left placement; `right:var(--gut)`; `text-align:right`; `max-width:min(14em,58vw)`; `transform-origin:right bottom`.
  - `layoutCards()`: `top = G.mapTop + INTRO_Y*G.k - height/2`.
  - `up()`: after `active` is computed, if `active===0` force the title's opacity to 0. Otherwise use `riseIn` as now.

- [ ] **Step 4: Run to verify it passes** at all six sizes.
  Expected: `pass:true`, every list empty.

- [ ] **Step 5: Commit** — `git add index.html tests/mergulho-check.js && git commit -m "Mar: título dos destinos antes da primeira ilha"`
