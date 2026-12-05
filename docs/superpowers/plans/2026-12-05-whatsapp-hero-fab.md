# Botão do WhatsApp: Hero → botão fixo — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Only one WhatsApp booking button is visible at a time: the hero's green button on the first screen, the floating `#fab` after the sea's wave reaches that button, with a ~0.5 s animation of the button turning into the floating one (and back).

**Architecture:** `up()` already runs on every scroll; it computes a new boolean `inHero` and, when it changes, calls `setFabMode(inHero, animate)`. The animation is a Web Animations API FLIP on `#fab` itself: it starts at the hero button's rect (size, position, pill shape, label text) and ends at its own corner position. Hidden buttons use `visibility:hidden` so they leave the Tab order and take no clicks.

**Tech Stack:** Static `index.html` (inline CSS/JS), browser tests injected via `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-05-whatsapp-hero-fab-design.md`

## Global Constraints

- Switch point: when the top edge of the sea (the wave) reaches the hero green button.
- Animation ~0.5 s, plays on its own (not scrubbed by scroll); label text fades out at the start; the green button is invisible from the start of the animation.
- Scrolling back past the same point plays it in reverse and the green button reappears.
- Final section unchanged: `#fab` keeps hiding via `.off` when `.dock` comes in.
- `prefers-reduced-motion: reduce`: no flight; a quick crossfade (≤ 200 ms).
- Exactly one of the two buttons is visible, clickable and focusable at any time (outside the animation itself).

## Review Focus

1. Scrolling back and forth across the switch point faster than 0.5 s: the last direction must win and the end state must be consistent (no two buttons, no stuck half-size fab). Test: Task 1 step 1 "rapid toggle".
2. After the animation, `#fab` must have no leftover inline size/transform, so resizing or rotating the phone keeps it in its CSS corner. Test: Task 1 step 1 "no inline leftovers".
3. Page loaded already scrolled into the route (browser restores scroll): fab shown directly, no animation on load. Test: Task 1 step 1 "first call no animation" via `setFabMode` called with `animate=false` on the first `up()`.
4. Language switch while in the route: the label copied into the fab during the animation must be the current language's text. Covered by copying `heroBtn.textContent` at animation start (no test; reviewer checks).
5. Coming back up from the final section straight to the hero: `.off` and hero mode combine so the fab stays hidden and the green button shows. Test: Task 1 step 1 sequence bottom → top.

---

### Task 1: Hero button ↔ floating button

**Files:**
- Modify: `index.html` — `#fab` markup (~line 457: add `<span class="fab-txt" aria-hidden="true"></span>`), CSS block at the end of `<style>`, `up()` (next to the existing `fab.classList.toggle('off',…)` ~line 863), new function near `linkWhats`.
- Create: `tests/fab-check.js`
- Modify: `tests/rota-run.js` (load `fab-check.js` after `barco-check.js`; add `F.pass` to `pass` and `fab:F.fails` to the summary)

**Interfaces:**
- Produces: `function setFabMode(inHero: boolean, animate: boolean): void`; module-level `let fabInHero=null` (null = not set yet); CSS classes `.fab.hero-mode` (fab hidden) and `.hero .btn.gone` (green button hidden); `window.__fab={pass,fails}`.
- Switch rule in `up()`: `inHero = seaTopOnScreen - waveH*0.5 > heroBtnRect.bottom`, where `seaTopOnScreen = sea.getBoundingClientRect().top` and `waveH` is the height of `svg.sea-edge`. First call: `setFabMode(inHero,false)`; later calls only when `inHero!==fabInHero`, with `animate=!reducedMotion`.

- [ ] **Step 1: Write the failing test `tests/fab-check.js`**

Helpers: `vis(el)=getComputedStyle(el).visibility!=='hidden'`, `hb=document.querySelector('.hero .btn')`, wait helper.
- **top:** `sc.scrollTop=0; up(); wait 700` → `vis(hb)` true, `vis(fab)` false, `elementFromPoint(fab center)` is not `fab`.
- **route:** scroll to card 1 stop (`(+cards[0].dataset.y)*G.k - vh*(G.mobile?.34:.5) + sea.offsetTop + G.mapTop`), `up()`, wait 50 → if `!matchMedia('(prefers-reduced-motion: reduce)').matches`: `fab.getAnimations().length>0` ("no animation on switch"). Wait 700 → `vis(hb)` false, `vis(fab)` true, `fab.getAnimations().length===0`.
- **no inline leftovers:** `fab.style.width`, `fab.style.height`, `fab.style.transform` are all `''`; `fab.getBoundingClientRect().width` equals the CSS size (56–62 px, ±1).
- **back to top:** scroll 0, `up()`, wait 700 → `vis(hb)` true, `vis(fab)` false.
- **rapid toggle:** route, wait 150, top, wait 150, route, wait 800 → `vis(fab)` true, `vis(hb)` false, no running animations, no inline leftovers.
- **final section then top:** `scrollTop=scrollHeight`, wait 700 → `vis(fab)` false; then scroll 0, wait 700 → `vis(hb)` true, `vis(fab)` false.
- Push a message per failure; end with `window.__fab={pass:fails.length===0,fails}`.

- [ ] **Step 2: Run it to see it fail**

Inject `tests/rota-run.js` in the preview at 1440×900.
Expected: `pass:false`, `fab` contains "fab visible in hero".

- [ ] **Step 3: Implement**

- CSS: `.fab.hero-mode{visibility:hidden;opacity:0;pointer-events:none}`; `.hero .btn.gone{visibility:hidden}`; `.fab .fab-txt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;white-space:nowrap;font:700 14px Sora,sans-serif;opacity:0;pointer-events:none}` (same font as `.btn`).
- `setFabMode(inHero, animate)`:
  - Cancel any running fab/label animations first (`getAnimations().forEach(a=>a.cancel())`), so the last call wins.
  - Without `animate`: toggle `.hero-mode` on fab and `.gone` on the hero button; done.
  - Going to the route (`inHero=false`): add `.gone` to the hero button, remove `.hero-mode`; copy `hb.textContent` into `.fab-txt`; animate fab with keyframes from `{transform:translate(dx,dy), width:bw, height:bh, borderRadius:'999px'}` to `{transform:'none', width:fw, height:fh, borderRadius:'50%'}`, where `dx=bR.right-fR.right`, `dy=bR.bottom-fR.bottom` (fab is anchored by right/bottom), duration 500 ms, easing `cubic-bezier(.2,.8,.2,1)`. Label: opacity 1→0 over the first 40 %. Icon (`svg`): opacity 0→1 over the last 50 %.
  - Going to the hero (`inHero=true`): play the same keyframes reversed; on `finish`, add `.hero-mode` to fab and remove `.gone` from the hero button.
  - With reduced motion: no flight; fade fab and hero button over 180 ms.
  - Animations use no `fill:'forwards'`, so no inline styles remain.
- `up()`: compute `inHero` per the Interfaces rule and call `setFabMode` as specified.
- The fab's hover/background colors already match the hero button (`a.btn,a.fab{background:#25D366}`).

- [ ] **Step 4: Run all tests**

Run `tests/rota-run.js` at 375×812, 360×640, 768×1024, 900×700, 1440×900 and `?lang=en` (1280×720).
Expected: `pass:true`, `fab:[]` everywhere. If the browser drops to a low frame rate (check `requestAnimationFrame` count over 1 s < 30), rerun; the card-animation checks are timing-sensitive.

- [ ] **Step 5: Look at it**

Screenshots on phone and desktop: (a) first screen, (b) ~250 ms into the switch (pill partway to the corner), (c) route with the round button, (d) back at the top.

- [ ] **Step 6: Commit and push**

```bash
git add index.html tests/fab-check.js tests/rota-run.js
git commit -F -   # "Botao do WhatsApp do Hero vira o botao fixo, com animacao" + Co-Authored-By line
```
Push with the PATH refresh used in this project.
