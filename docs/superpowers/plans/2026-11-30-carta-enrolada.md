# Carta enrolada Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the white island name with a rolled paper chart that unrolls into the card when the boat arrives, on desktop and mobile.

**Architecture:** The existing `.card` and its open/close logic stay as they are. Today `.card.show` drives the card and `.isle-label.on` drives the closed name, both set in `up()`. The changes:
- `.isle-label` becomes `.isle-roll`, a rolled-paper bar with the name and coordinates.
- The card gets a paper look and a `clip-path` reveal from the middle, so its layout size never changes and `layoutCards()` centering still holds.
- On mobile, the same reveal plays on the bottom panel, and a small `.isle-roll` sits beside the pin.

**Tech Stack:** Static HTML/CSS/JS in `site-tela-cheia.html`. Checks run as browser scripts in the built-in browser, at `http://localhost:5517` (launch config "esbocos").

**Spec:** `docs/superpowers/specs/2026-11-30-carta-enrolada-design.md`

## Global Constraints
- **Look:** paper only, with no sticks, dark caps or outlines.
  - Closed roll: square ends and a thin seam line about 80% down (as in `esbocos/mapa-pirata-v5.html`, option A).
  - Open card: flat top and bottom edges, 4px corners.
  - Isobath texture in one corner at about 16% opacity.
  - The card is the same in both themes.
- **Palette:** navy #151E3F, cream #F2E1BB, ocean #154566, roll gradient #FAF0D8 → #EBD6A8 → #C9AE78, seam #B99A62.
- **Animation:**
  - Open/close takes about 0.5s with `cubic-bezier(.2,.8,.2,1)`.
  - The reveal grows from the vertical middle outward.
  - `prefers-reduced-motion` means the card appears and disappears with no animation.
- **Card content:**
  - Header: name + coordinates.
  - The `.num` element is removed.
  - The button reads exactly "Quero esse passeio", with no arrow.
- **Coordinates** go in a `data-coord` on each card, marked approximate in an HTML comment:
  - Ilha do Cardoso: 25°08′S 47°58′W
  - Ilha do Bom Abrigo: 25°07′S 47°52′W
  - Ilha Comprida: 24°50′S 47°40′W
- **Rolls:**
  - Desktop: same width as the card, about 50px tall, vertically centered on the pin.
  - Mobile: about 34px tall, name only, beside the pin on the inner side.
  - On mobile, the roll hides near the top dots (existing rule).
- **Unchanged:** the route, the boat, the stop/close timing, the gallery and the lightbox.
- **Viewports:** 375×812, 768×1024, 819×1180, 820×1180, 900×700, 1280×720, 1366×768, 1920×1080, 2560×1440.
- **No git repo:** "Commit" means save the file and re-run the checks.

## Review Focus
1. **Reveal must not cut off the content.** After the card opens, the content must not stay clipped. Test: at each stop, wait 700ms, then the card's computed `clip-path` is `inset(0px)` or `none`, and its rect is fully in view.
2. **Fast scrolling past a stop:** if open/close toggles mid-animation, the card must not get stuck half-open. Test: toggle `.show` on, then off after 150ms, then on again; after 700ms the clip-path is fully open.
3. **Lightbox and dots must stay clickable.** Clicks on a closed card must not open the lightbox, and the open card's gallery must stay clickable. Test: `pointer-events` is `none` on a closed card. On an open card, `elementFromPoint` at the gallery center returns the gallery or one of its children.
4. **Long island names on narrow screens:** the roll text must not overflow the roll. Test: for each `.isle-roll`, `scrollWidth <= clientWidth + 1` at 375 and 900.
5. **Night theme:** the card stays paper-colored. Test: set `sc.dataset.theme` to the other theme value. The card background still computes to #F2E1BB (`rgb(242, 225, 187)`).

---

### Task 1: Write the checks first (RED)

**Files:**
- Create: `tests/carta-check.js`. It sets `window.__carta = {pass, fails}` and is loaded the same way as `rota-check.js`.
- Modify: `tests/rota-check.js`. Replace `.isle-label` with `.isle-roll` (still checked against the boat). The class is `.on` when visible.
- Modify: `tests/rota-run.js`. Also load `carta-check.js` after `rota-check.js`, and add `carta` to the summary.

**Interfaces:**
- Produces: `window.__carta = {pass:boolean, fails:string[]}`.
- Consumes (from Task 2): `.isle-roll` with children `.nm` and `.co`, and the `.card[data-coord]` header `.card-head .nm` / `.card-head .co`.

- [ ] **Step 1: Write `carta-check.js` assertions**
  - **Structure:**
    - 3 `.isle-roll` elements.
    - Each roll's `.nm` equals its card's `.card-head .nm`.
    - On desktop, each roll's `.co` equals its card's `data-coord`.
    - No `.card .num`.
    - Each `.card .go` text is exactly "Quero esse passeio".
  - **Desktop only — roll geometry:**
    - The roll's width equals the card's width within 2px.
    - The roll's vertical center equals the pin's center within 3px.
  - **Mobile — roll placement:** the roll is beside the pin. Its rect's vertical center is within 3px of the pin center, and it does not overlap the pin's rect.
  - **Review Focus 1–5:** as written above.
  - **Roll visibility:** at each stop, the roll for that card has no `.on`, and the rolls of the other cards that are in view have `.on`.
- [ ] **Step 2: Run the checks at 1280×720 and 375×812.** Expected: `pass:false`, failing on "3 .isle-roll" (the rolls don't exist yet).

### Task 2: Desktop roll and paper card (GREEN on desktop)

**Files:**
- Modify: `site-tela-cheia.html`.
  - **Card markup:** replace `.num` + `h4` with `<div class="card-head"><span class="nm">…</span><span class="co">…</span></div>`. Add `data-coord`. Remove the arrow from `.go`.
  - **Labels:** the `labels` creation becomes rolls. The variable name `labels` can stay, but each element is `div.isle-roll` with `.nm` + `.co` + `.seam`.
  - **`layoutCards()`:** on desktop, the roll gets `left`/`width` equal to the card's, and `top` equal to the pin y (centered with `translateY(-50%)`).
  - **CSS:**
    - The paper card gets a `::before` isobath SVG background (data-URI).
    - The reveal is `clip-path: inset(calc(50% - 25px) 0 calc(50% - 25px) 0)`, going to `inset(0)` on `.show`.
    - Opacity on `.show` stays at 1. The card's current translateY entrance is removed.
  - **Keep:** the existing `.card:not(.show){pointer-events:none}`.

**Interfaces:**
- Produces: `.isle-roll` (class `on` = visible) and `.card-head .nm` / `.co`. `up()` keeps toggling `.show` and `.on`.

- [ ] **Step 1: Implement the markup and CSS above.** The gallery script reads the title from `h4`; switch it to `.card-head .nm`.
- [ ] **Step 2: Run the checks at 1280×720, 1920×1080, 2560×1440 and 900×700.** Expected: `carta.pass` and `rota.pass` are true at all four.
- [ ] **Step 3: Take a screenshot at stop 01 and halfway through opening (~250ms after `.show`).** Expected: a paper roll with a seam, and a reveal growing from the middle.

### Task 3: Mobile roll and unrolling panel (GREEN everywhere)

**Files:**
- Modify: `site-tela-cheia.html`, in the mobile media query and `layoutCards()`.
  - **Roll:** 34px tall, name only (`.co` hidden), `width:auto`, `max-width:calc(100% - 2*gap)`, beside the pin. Placement stays as today's label: `left` or `right` from the pin, with gap 34px.
  - **Panel:** same clip-path reveal, about 34px closed band in the middle.
  - **Font size:** the roll's font shrinks to 15px if it overflows; the CSS clamp handles this.

- [ ] **Step 1: Implement the mobile styles and the `layoutCards()` branch.**
- [ ] **Step 2: Run both checks at all 9 viewports.** Expected: `pass:true` for both, everywhere. The console has no errors.
- [ ] **Step 3: Take mobile screenshots: a roll beside the pin, and the panel mid-open and fully open.**
- [ ] **Step 4:** In the spec, note any value that differs from it.
