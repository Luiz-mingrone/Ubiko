# O mar cobrindo o Hero: mergulho com o texto afundando — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** While the sea rises over the sticky hero, the photo "dives" (zooms, blurs, turns ocean blue) and the hero text sinks with the water, and the wave edge becomes taller, layered and foamy.

**Architecture:** `up()` (runs on every scroll) computes the cover progress `p` and calls a new `heroDive(p, reduced)`, which writes only `transform` and `opacity` (compositor-friendly). The blur is a second, pre-blurred copy of the photo whose opacity follows `p`. The wave IIFE gains a middle layer, a second foam line and an amplitude factor driven by `p`; it redraws on scroll with its clock frozen, as today.

**Tech Stack:** Static `index.html` (inline CSS/JS); browser tests injected via `tests/rota-run.js`.

**Spec:** `docs/superpowers/specs/2026-12-10-hero-mergulho-design.md` (sketch: `esbocos/hero-mar-v2.html`)

## Global Constraints

- Progress `p` goes from 0 (top) to 1 (hero fully covered), driven by scroll. Scrolling back undoes everything. Easing `e = p*p*(3-2p)`.
- Background: photo scale `1 + .22e`; blur up to ~6 px; ~60% ocean tint. The spec's "~35% darker" comes from the ocean tint itself: no separate `brightness` filter, because a per-frame filter on the full-screen photo is what the blur-copy approach avoids.
- Text: the block (title, phrase, green button) moves down `.18 × screen height × e` and fades.
- Wave: taller, layered (light back, middle, front), white foam line plus a dashed sand line; livelier while rising, calm once the hero is covered.
- `prefers-reduced-motion: reduce`: no zoom, no blur, text does not move; the water rises as today.
- Blur is never recomputed per frame: a pre-blurred copy cross-fades by opacity.
- Unchanged: sticky hero, map, route, cards, colors, the WhatsApp switch rule and its animation.

## Review Focus

1. The green button moves down with the text, so the WhatsApp switch (wave reaches the button) happens at a different scroll point. The switch, its FLIP animation and keyboard focus must still work. Test: the existing `tests/fab-check.js` must stay green at every size (Task 1 step 4).
2. A fading green button would make the floating button "pop" to full opacity when the flight starts. The button moves but stays fully opaque; only title and phrase fade. Test: Task 1 "button stays opaque".
3. Language switch or resize mid-passage: the text offset is in px of the current screen height and is recomputed in `up()` (called by `relayout`). Test: Task 1 "offset follows resize".
4. Old navy `#shade` overlay darkened the hero up to .6 and covered the text. It is replaced by the ocean tint under the text, so there is not a double darkening. Test: Task 1 "no navy shade".
5. Scroll jank on phones. Only transform/opacity change per frame; the photo element itself has no dynamic `filter`. Test: Task 1 "photo filter static"; fps check in Task 2 step 5.

---

### Task 1: Photo dive + sinking text

**Files:**
- Modify: `index.html`:
  - hero markup (~line 471): add `<div class="photo-blur" aria-hidden="true"></div>` right after `.photo`.
  - CSS block at the end of `<style>`.
  - `up()` (~line 879): replace the `shade.style.opacity=…` line with the `heroDive` call.
  - new function next to `up()`.
- Create: `tests/mergulho-check.js`
- Modify: `tests/rota-run.js` (load `mergulho-check.js` after `fab-check.js`; add `M.pass` to `pass` and `mergulho:M.fails` to the summary)

**Interfaces:**
- Produces: `function heroDive(p: number, reduced: boolean): void` (global). It sets:
  - `.photo` `transform: scale(s)`, where `s = reduced ? 1 : 1+.22e`;
  - `.photo-blur` `opacity: reduced ? 0 : e`;
  - `#shade` `opacity: .6e`;
  - `.hero-txt` `transform: translateY(calc(-50% + Ypx))`, where `Y = reduced ? 0 : .18·vh·e`;
  - `h1` and `p` inside `.hero-txt`: `opacity: max(0, 1-1.1e)` (also with reduced).
- Produces: `window.__mergulho={pass,fails}`.
- Progress in `up()`: `p = clamp(sc.scrollTop / sea.offsetTop, 0, 1)`; `reduced = REDUCED.matches` (const already defined near `setFabMode`).

- [ ] **Step 1: Write the failing test `tests/mergulho-check.js`**

Use the helpers of the other checks: `go(y)` sets `sc.scrollTop` then calls `up()`; `wait`; `S = sea.offsetTop`. Name the hero parts `photo`, `blur = .photo-blur`, `shade = #shade`, `txt = .hero-txt`, `h1`, `para` and `hb = .hero .btn`. Read the scale from `new DOMMatrix(getComputedStyle(photo).transform).a`.

- **top:** `go(0)` → scale `1±.005`, `blur` opacity `0`, `shade` opacity `0`, `h1` opacity `1`. Record `y0 = txt.getBoundingClientRect().top`.
- **half:** `go(S*.5)` → (e = .5)
  - scale `1.11±.01`;
  - `blur` opacity `.5±.02`;
  - `shade` opacity `.3±.02`;
  - `txt` top `− y0 ≈ .09·vh ±2px`;
  - `h1` and `para` opacity `.45±.02`.
- **button stays opaque:** at half, `getComputedStyle(hb).opacity==='1'` and every ancestor up to `.hero` has opacity 1.
- **covered:** `go(S)` → scale `1.22±.01`, `blur` `1`, `shade` `.6±.02`, `h1` opacity `0`.
- **back:** `go(0)` → same as top.
- **no navy shade:** `getComputedStyle(shade).backgroundColor` is `rgb(21, 69, 102)` (ocean), and `shade` sits below the text (computed `z-index` of `shade` < that of `txt`).
- **photo filter static:** `getComputedStyle(photo).filter==='none'` at half. `getComputedStyle(blur).filter` contains `blur(` and is the same at top and at half.
- **reduced:** `heroDive(.5,true)` → scale `1`, `blur` `0`, `txt` top `=== y0 ±1`, `shade` `.3±.02`. Then `go(0)` to restore.
- **offset follows resize:** at half, store the offset `d1`; call `relayout()`; the offset is unchanged `±1` (same vh). This only checks that `relayout` recomputes the offset without breaking it.
- End with `window.__mergulho={pass:fails.length===0,fails}`.

- [ ] **Step 2: Run it to see it fail**

Inject `tests/rota-run.js` in the preview at 1440×900 (preview pane visible).
Expected: `pass:false`, `mergulho` contains "scale" failures, or "heroDive is not defined".

- [ ] **Step 3: Implement**

- CSS:
  - `.photo-blur` copies `.photo`'s background and position;
  - `filter: blur(6px)` set once;
  - `inset:-24px`, so the blurred edge doesn't show;
  - `opacity:0`, `pointer-events:none`;
  - z-index: above `.photo`, below `#shade`.
- `.photo` and `.photo-blur` get `will-change:transform` (`.photo-blur` also `opacity`). They share the scale: put both inside the transformed element, or apply the same scale to both. Your choice; the test reads `.photo`.
- `#shade`: background `var(--ocean)`, z-index below `.hero-txt` and above the photos.
- `heroDive` as in Interfaces. Only `transform` and `opacity` change per call.

- [ ] **Step 4: Run all tests**

Run `tests/rota-run.js` at 375×812, 360×640, 768×1024, 900×700, 1280×720 (`?lang=en`) and 1440×900.
Expected: `pass:true`, `mergulho:[]` and `fab:[]` everywhere.
If card-animation checks fail, check fps (`requestAnimationFrame` count over 1 s). Below 30 means rerun: those checks are timing-sensitive.

- [ ] **Step 5: Commit**

```bash
git add index.html tests/mergulho-check.js tests/rota-run.js
git commit -F -   # "Hero: foto mergulha e o texto afunda com o mar" + Co-Authored-By line
```

### Task 2: Taller layered wave with foam

**Files:**
- Modify: `index.html`:
  - `svg.sea-edge` markup (~line 487): add `<path id="edgeMid" fill="#1a5a80"/>` between `edgeBack` and `edgeFront`. Turn `edgeLine` into the white foam line (stroke `#fff`, opacity .75, width 5, round caps). Add `<path id="edgeFoam" fill="none" stroke="#F2E1BB" stroke-opacity=".45" stroke-width="2.5" stroke-dasharray="14 22"/>` last.
  - CSS `.sea svg.sea-edge` height `--edge` (~line 198): from `clamp(50px,6vw,110px)` to `clamp(80px,10vw,170px)`.
  - wave IIFE (~line 819).
- Modify: `tests/mergulho-check.js` (add the wave checks)

**Interfaces:**
- Consumes: `p` from Task 1 (in `up()`).
- Produces: `function edgeLift(p: number): void` (global). It stores the amplitude factor `k = 1 + .8·sin(π·min(1, 1.3p))` (so k=1 at p=0 and at p≥.77, peak 1.8 around p≈.38) and redraws the edge with the current clock. `up()` calls `edgeLift(p)` right after `heroDive`.
- `wave(t, base, ph)` gains the factor `k` on its amplitudes (`a1`, `a2`, `a3`). The `tanh` limiter stays, so the crest never leaves the band. Layers: back `wave(t*.8,48,2.1)`, mid `wave(t*.9,54,1.1)`, front `wave(t,60,0)`. `edgeFoam` follows the front line offset by +6 units.

- [ ] **Step 1: Add the failing wave checks**

- **layers:** `#edgeBack`, `#edgeMid`, `#edgeFront`, `#edgeLine`, `#edgeFoam` exist. `#edgeLine` stroke is `rgb(255, 255, 255)`.
- **taller:** at 1440×900, `svg.sea-edge` height ≥ 140px. On every size it is ≥ 80px.
- **livelier while rising:** `go(S*.38)`, then `h1=edgeLine.getBBox().height`; `go(S)`, then `h2` the same way. Expect `h1 > h2*1.3`. The redraw must happen synchronously inside `up()`.
- **reduced motion:** not testable by emulation. The reviewer checks that with reduced motion the edge is drawn once with `k=1` and `edgeLift` does not redraw.

- [ ] **Step 2: Run to see them fail**

Expected: "no #edgeMid", "edge height", "wave not livelier".

- [ ] **Step 3: Implement** as in Interfaces. Keep the existing frozen-clock loop. `edgeLift` redraws with the frozen `clock` value: its shape follows the scroll, not time.

- [ ] **Step 4: Run all tests** at the six sizes, as in Task 1 step 4.
Expected: `pass:true` everywhere.

- [ ] **Step 5: Look at it and measure fps**

- Screenshots at 0, 30%, 60% and 100% of the passage, at 375×812 and 1440×900.
- fps while scrolling: scroll `sc` by small steps over 1 s in a `requestAnimationFrame` loop and count frames. Expected: ≥ 50 at 1440×900 when the browser idles at ~60 (measure that first).

- [ ] **Step 6: Commit and push**

```bash
git add index.html tests/mergulho-check.js
git commit -F -   # "Onda mais alta, em camadas e com espuma" + Co-Authored-By line
```
Push with the PATH refresh used in this project.
