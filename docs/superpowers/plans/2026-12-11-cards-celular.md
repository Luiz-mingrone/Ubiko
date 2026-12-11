# Cards no celular — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phones (≤819px) the open island card shows its whole text (no "Ler mais") and, when it doesn't fit, the whole card scrolls inside itself, with the booking button pinned at its foot.

**Architecture:** `fitCards()` in `index.html` gets a phone branch: instead of clamping `<p>`, it caps the card's height at the existing phone budget and marks it scrollable. CSS makes the capped card `overflow-y:auto`, pins `a.go` with `position:sticky;bottom:0`, and draws a fade above it while there is more below. A scroll listener toggles the fade; the show/hide code in `up()` resets `scrollTop` when a card opens.

**Tech Stack:** Static HTML/CSS/JS in `index.html`; browser-run checks in `tests/*.js` via `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-11-cards-celular-design.md`

## Global Constraints

- Only phones change: `matchMedia('(max-width:819px)')`. At ≥820px everything stays as today, including "Ler mais" on desktop.
- Card spans from 56px below the top to 12px above the WhatsApp button: budget `fabRest()-12-56` (already computed in `fitCards`).
- No "Ler mais" on phones; the text is never clamped there.
- When the card is scrolled to its end (or start), further dragging scrolls the page: no `overscroll-behavior:contain` on the card.
- If the content fits, the card does not scroll (e.g. 375×812).
- Journey rhythm and card show/hide unchanged.

## Review Focus

1. Switching PT↔EN on a small phone changes text length: the card must refit (still within budget, scrollable or not as needed).
2. Resizing/rotating from phone to ≥820px: the card loses its height cap and scroll state; desktop "Ler mais" works again.
3. A card left `expanded` by the desktop "Ler mais" then shown on a phone: no clamp, no "Ler less" button, same phone behaviour.
4. Tapping the photo of a scrolled card still opens the full-screen gallery.
5. The booking link stays fully inside the card's visible box at scroll start and end, and keeps its keyboard focus ring visible.

---

### Task 1: Phone cards scroll inside themselves

**Files:**
- Modify: `index.html` — CSS phone block near line 228 (`@media (max-width:819px)` for `.sea .card`), `fitCards()` (~line 1027), card show/hide loop in `up()` (~line 985).
- Test: `tests/carta-check.js` (new block after the "descrição longa" loop, ~line 110).

**Interfaces:**
- Consumes: `fabRest()`, `relayout()`, `Idioma.set(lang)`, `G.mobile`, `cards`, `sc`, `vh`, `wait(ms)` (all existing in page/test).
- Produces: classes on `.sea .card` — `scrolls` (card height capped and scrollable) and `more-below` (fade shown); inline `style.maxHeight` set only on phones.

- [ ] **Step 1: Write the failing test** in `tests/carta-check.js`, run only when `G.mobile`:

For each card `c` (index `i`), scroll to it the same way the "descrição longa" loop does and wait 900ms, then:
```js
const p=c.querySelector('p'), more=c.querySelector('.more'), go=c.querySelector('.go'), r=()=>c.getBoundingClientRect();
const budget=fabRest()-12-56;
if(more && !more.hidden) fails.push('phone card '+(i+1)+' still shows "Ler mais"');
if(p.scrollHeight>p.clientHeight+1) fails.push('phone card '+(i+1)+' text clamped');
if(r().bottom>fabRest()-12+1) fails.push('phone card '+(i+1)+' goes under the WhatsApp button');
const over=c.scrollHeight>c.clientHeight+1;
if(over!==c.classList.contains('scrolls')) fails.push('phone card '+(i+1)+' scrolls class wrong');
if(over){
  if(getComputedStyle(c).overflowY!=='auto') fails.push('phone card '+(i+1)+' not scrollable');
  if(getComputedStyle(c).overscrollBehaviorY!=='auto') fails.push('phone card '+(i+1)+' traps the page scroll');
  if(!c.classList.contains('more-below')) fails.push('phone card '+(i+1)+' no fade at start');
  const inBox=()=>{ const g=go.getBoundingClientRect(), b=r(); return g.top>=b.top-1&&g.bottom<=b.bottom+1; };
  if(!inBox()) fails.push('phone card '+(i+1)+' booking link hidden at start');
  c.scrollTop=c.scrollHeight; c.dispatchEvent(new Event('scroll')); await wait(50);
  if(c.classList.contains('more-below')) fails.push('phone card '+(i+1)+' fade still at end');
  if(!inBox()) fails.push('phone card '+(i+1)+' booking link hidden at end');
  /* Review Focus 4 */
  c.querySelector('.gallery').click(); await wait(400);
  if(!document.querySelector('.lb.open')) fails.push('phone card '+(i+1)+' gallery does not open when scrolled');
  document.querySelector('.lb-x').click(); await wait(400);
  /* reopens from the top */
  sc.scrollTop=0; up(); await wait(600); /* then scroll back to the card as above, wait 900 */
  if(c.scrollTop!==0) fails.push('phone card '+(i+1)+' did not reopen at the top');
}
```
Plus, once, on card 3 (Review Focus 1, 3): `c.classList.add('expanded'); Idioma.set('en'); await wait(600);` then repeat the "still shows Ler mais", "text clamped", "under the WhatsApp button" and "scrolls class wrong" checks with label `'EN '`, then `Idioma.set('pt'); await wait(600);`.

In `tests/mergulho-check.js` or `carta-check.js` desktop path (Review Focus 2), when `!G.mobile`: every card has `style.maxHeight===''` and no `scrolls` class.

- [ ] **Step 2: Run to see it fail**

Run in the preview at 360×640: inject `tests/rota-run.js` (cache-busted) and read `window.__rotaSummary`.
Expected: `carta` contains `phone card 1 still shows "Ler mais"` (and the same for 2, 3).

- [ ] **Step 3: Implement in `index.html`**

- `fitCards()`: at the start of each card reset `c.style.maxHeight=''` and remove `scrolls`. On phones: hide `more`, remove `expanded`, never add `clamp`/`scroll` to `p`; if `c.offsetHeight>budget`, set `c.style.maxHeight=budget+'px'` and add `scrolls`, then update `more-below`. Desktop branch unchanged.
- CSS inside the phone `@media (max-width:819px)`: `.sea .card.scrolls{overflow-y:auto;overscroll-behavior:auto;scrollbar-width:thin}`; `.sea .card.scrolls .go{position:sticky;bottom:<negative card bottom padding>;background:<card paper colour #F2E1BB>;padding-bottom:<card bottom padding>}` so the link sits on the card's bottom edge; a fade `::before` on `.go` (gradient from transparent to #F2E1BB, ~28px tall, above the link) shown only under `.sea .card.more-below`.
- One `scroll` listener per card (added once, e.g. where `more` is created) toggling `more-below` = `scrollTop+clientHeight<scrollHeight-2`.
- In `up()`'s show/hide loop: when a card goes from not-`show` to `show`, set `c.scrollTop=0` and update `more-below`.

- [ ] **Step 4: Run to see it pass**

Run `tests/rota-run.js` at 360×640, then 375×812, 768×1024, 900×700, 1440×900 and 1280×720 with `?lang=en`.
Expected: `"pass":true` at every size. At 375×812 no card has `scrolls` (text fits). Known intermittent checks (card animation, fab focus) may need a rerun; a rerun that passes is acceptable and gets a ledger ruling.

- [ ] **Step 5: Commit**

```bash
git add index.html tests/carta-check.js
git commit -m "Cards no celular: texto inteiro, rolando dentro do card"
```
