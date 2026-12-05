# Barco que troca de cor — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Each click or tap on the boat moves it to the next color of a 5-color cycle, with no hint that it can be clicked.

**Architecture:** The boat (`<g id="boat">` inside `#boatLayer`, which has `pointer-events:none`) gets a transparent hit circle that alone receives clicks. The logo's fill reads a CSS variable `--boat` set on `#boat`; a click handler advances an index and sets the variable. A soft dark `drop-shadow` keeps light colors visible on the sand.

**Tech Stack:** Static HTML/SVG/JS in `index.html`; browser tests injected through `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-05-barco-cores-design.md`

## Global Constraints

- Cycle, in order: `#FFFFFF` → `#F2E1BB` → `#F58A55` → `#FFD166` → `#55DDE0` → back to `#FFFFFF`.
- No hint: no text, no animation, `cursor` stays default over the boat.
- Instant swap: no transition on the color.
- Every page load starts at white; nothing is saved (no localStorage).
- Shadow on the boat in every color.
- Boat stays `aria-hidden` and out of the Tab order.
- Only the hit circle receives pointer events; the rest of `#boatLayer` keeps `pointer-events:none`.

## Review Focus

1. Touch-scrolling that starts on the boat on a phone: the page must still scroll (the hit circle is inside `#scr`, so the scroll should pass through). Test: Task 1 step 1 checks `touch-action` on the hit circle is not `none`.
2. Clicking near the boat but outside the hit circle must not change the color and must still reach what is underneath (cards, gallery). Test: Task 1 step 1, a click 120px away from the boat center leaves the color unchanged.
3. Clicking the boat must not open or close cards or move the page. Test: Task 1 step 1 checks `scr.scrollTop` is unchanged after 5 clicks.
4. Double-clicking selects text or zooms on mobile: the hit circle gets `user-select:none` and `touch-action:manipulation`. Test: same as 1 (`touch-action` is `manipulation`).
5. The boat on the sand at the end of the route in beige: covered by the shadow; checked visually in Task 1 step 5.

---

### Task 1: Clickable color cycle on the boat

**Files:**
- Modify: `index.html` (the `#boatShape` group with `fill="#ffffff"` near line 409; `#boat` in `#boatLayer` near line 544; CSS block at the end of `<style>`; script after `sc.addEventListener('scroll',up,...)`)
- Create: `tests/barco-check.js`
- Modify: `tests/rota-run.js` (load `barco-check.js` after `idioma-check.js`; include its result in `pass` and as `barco:` in the summary)

**Interfaces:**
- Produces: `const BOAT_COLORS=['#FFFFFF','#F2E1BB','#F58A55','#FFD166','#55DDE0']`; element `<circle class="boat-hit">` inside `#boat`; CSS var `--boat` on `#boat`; result `window.__barco={pass,fails}`.

- [ ] **Step 1: Write the failing test `tests/barco-check.js`**

Scroll so the boat is visible in the sea (between pins 01 and 02), then:
- `document.querySelector('#boat .boat-hit')` exists; its computed `cursor` is `auto`/`default`; its computed `touch-action` is `manipulation`.
- Read the logo fill with `getComputedStyle(document.querySelector('#boatShape > g')).fill` (or the `use` target): starts as `rgb(255, 255, 255)`.
- Dispatch 5 clicks on the boat's screen center (`elementFromPoint` must return `.boat-hit`); after each, the fill equals, in order: `rgb(242, 225, 187)`, `rgb(245, 138, 85)`, `rgb(255, 209, 102)`, `rgb(85, 221, 224)`, `rgb(255, 255, 255)`.
- `sc.scrollTop` is the same before and after the clicks.
- A click at boat center + 120px x does not change the fill.
- `getComputedStyle(boat).filter` contains `drop-shadow`.
- `localStorage` has no new key after the clicks.

- [ ] **Step 2: Run it to see it fail**

Run in the preview at 1440x900: inject `tests/rota-run.js`, read `window.__rotaSummary`.
Expected: `pass:false`, `barco` lists "no .boat-hit".

- [ ] **Step 3: Implement in `index.html`**

- `#boatShape` group: `fill="#ffffff"` → `style="fill:var(--boat,#fff)"`.
- In `#boat`, after the `<use>`: `<circle class="boat-hit" r="70"/>` (map units; the logo is ~150 wide at scale .3·.81).
- CSS: `.boat-hit{fill:transparent;pointer-events:all;touch-action:manipulation;user-select:none;-webkit-tap-highlight-color:transparent}` and `#boat{filter:drop-shadow(0 2px 4px rgba(8,14,32,.55))}`.
- JS: `BOAT_COLORS` and an index starting at 0; `click` on `.boat-hit` → index = (index+1) % 5, `boat.style.setProperty('--boat',BOAT_COLORS[index])`. No transition, no storage.

- [ ] **Step 4: Run the tests at every size**

Run `tests/rota-run.js` at 375x812, 360x640, 768x1024, 900x700, 1280x720, 1440x900 and with `?lang=en`.
Expected: `pass:true` everywhere, `barco:[]`.

- [ ] **Step 5: Look at it**

Screenshot the boat in each of the 5 colors over the sea, and the beige boat on the sand at the end of the route (phone and desktop). Expected: all visible.

- [ ] **Step 6: Commit and push**

```bash
git add index.html tests/barco-check.js tests/rota-run.js
git commit -F -   # "Barco troca de cor ao clicar (branco, areia, laranja, amarelo, azul claro)" + Co-Authored-By line
```
Push with the PATH refresh used in this project.
